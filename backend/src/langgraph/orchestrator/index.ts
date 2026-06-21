import { StateGraph, END, START, MemorySaver } from "@langchain/langgraph";
import { GraphState, IGraphState } from "../state/graphState";
import { plannerAgent, researchAgent, financialAgent, newsAgent } from "../agents/dataAgents";
import { sentimentAgent, competitorAgent, valuationAgent, riskAgent } from "../agents/analysisAgents";
import { bullAgent, bearAgent, redTeamAgent, reflectionAgent } from "../agents/debateAgents";
import { judgeAgent, memoAgent } from "../agents/synthesisAgents";

/**
 * Wraps an agent function with an exponential backoff retry mechanism.
 * Ensures the graph remains resilient to intermittent API failures.
 */
const withRetries = (agentFn: (state: IGraphState) => Promise<Partial<IGraphState>>, maxRetries = 3) => {
  return async (state: IGraphState): Promise<Partial<IGraphState>> => {
    let attempt = 0;
    while (attempt < maxRetries) {
      try {
        const result = await agentFn(state);
        // If the agent intentionally returned errors (e.g. LLM parsing failed), retry
        if (result.errors && result.errors.length > 0 && attempt < maxRetries - 1) {
          attempt++;
          await new Promise(res => setTimeout(res, 1000 * Math.pow(2, attempt))); // Exponential backoff
          continue;
        }
        return result;
      } catch (e: any) {
        attempt++;
        if (attempt >= maxRetries) {
          return { errors: [`Critical Node Failure after ${maxRetries} attempts: ${e.message}`] };
        }
        await new Promise(res => setTimeout(res, 1000 * Math.pow(2, attempt)));
      }
    }
    return {};
  };
};

/**
 * Compiles the complete Directed Acyclic Graph (DAG) for AlphaMind.
 * Incorporates checkpoints (MemorySaver) and wrapped retry nodes.
 */
export const createCompiledWorkflow = () => {
  const workflow = new StateGraph<IGraphState>({ channels: GraphState })
    .addNode("planner", withRetries(plannerAgent))
    .addNode("research", withRetries(researchAgent))
    .addNode("financial", withRetries(financialAgent))
    .addNode("news", withRetries(newsAgent))
    .addNode("sentiment", withRetries(sentimentAgent))
    .addNode("competitor", withRetries(competitorAgent))
    .addNode("valuation", withRetries(valuationAgent))
    .addNode("risk", withRetries(riskAgent))
    .addNode("bull", withRetries(bullAgent))
    .addNode("bear", withRetries(bearAgent))
    .addNode("redTeam", withRetries(redTeamAgent))
    .addNode("reflection", withRetries(reflectionAgent))
    .addNode("judge", withRetries(judgeAgent))
    .addNode("memo", withRetries(memoAgent));

  workflow.addEdge(START, "planner");
  
  // Parallel Fan-Out
  workflow.addEdge("planner", "research");
  workflow.addEdge("planner", "financial");
  workflow.addEdge("planner", "news");

  // Fan-In to Sentiment & Competitor
  workflow.addEdge("research", "sentiment");
  workflow.addEdge("news", "sentiment");
  workflow.addEdge("financial", "competitor");
  
  // Fan-In to Valuation & Risk
  workflow.addEdge("competitor", "valuation");
  workflow.addEdge("financial", "valuation");
  workflow.addEdge("research", "risk");
  workflow.addEdge("news", "risk");

  // Fan-In to Theses
  workflow.addEdge("sentiment", "bull");
  workflow.addEdge("valuation", "bull");
  workflow.addEdge("risk", "bull");

  workflow.addEdge("sentiment", "bear");
  workflow.addEdge("valuation", "bear");
  workflow.addEdge("risk", "bear");

  workflow.addEdge("bull", "redTeam");
  workflow.addEdge("bear", "redTeam");
  workflow.addEdge("redTeam", "reflection");

  // Conditional Routing (Reflection Loop)
  workflow.addConditionalEdges("reflection", (state: IGraphState) => {
    // Hard cap at 3 iterations to prevent infinite debate loops
    if (state.debate_status === "iterate" && state.debate_iteration < 3) {
      return ["bull", "bear"]; 
    }
    return "judge";
  });

  workflow.addEdge("judge", "memo");
  workflow.addEdge("memo", END);

  // Initialize MemorySaver to persist thread state across steps
  const checkpointer = new MemorySaver();

  return workflow.compile({ checkpointer });
};

/**
 * Runs the workflow and yields streaming state updates for real-time WebSockets.
 * 
 * @param ticker The target asset ticker
 * @param request The specific user prompt
 * @param threadId Unique identifier for checkpoint persistence
 */
export async function* streamResearchWorkflow(ticker: string, request: string, threadId: string) {
  const app = createCompiledWorkflow();
  
  const initialState: Partial<IGraphState> = {
    ticker,
    user_request: request,
    debate_iteration: 0,
    errors: []
  };

  const config = { configurable: { thread_id: threadId } };

  // Stream events node by node
  const stream = await app.stream(initialState, config);

  for await (const chunk of stream) {
    // Yield each node's state update so the WebSocket API can broadcast it
    yield chunk;
  }
  
  // Return the final compiled state from the checkpointer
  const finalState = await app.getState(config);
  return finalState.values;
}

import { StateGraph, END, START } from "@langchain/langgraph";
import { GraphState, IGraphState } from "../state/graphState";
import { plannerAgent, researchAgent, financialAgent, newsAgent } from "../agents/dataAgents";
import { sentimentAgent, competitorAgent, valuationAgent, riskAgent } from "../agents/analysisAgents";
import { bullAgent, bearAgent, redTeamAgent, reflectionAgent } from "../agents/debateAgents";
import { judgeAgent, memoAgent } from "../agents/synthesisAgents";

/**
 * Compiles the complete Directed Acyclic Graph (DAG) for the AlphaMind
 * multi-agent reasoning framework, utilizing LangGraph's StateGraph.
 */
export const createWorkflow = () => {
  const workflow = new StateGraph<IGraphState>({ channels: GraphState })
    // Phase 1: Planning
    .addNode("planner", plannerAgent)
    
    // Phase 2: Data Gathering
    .addNode("research", researchAgent)
    .addNode("financial", financialAgent)
    .addNode("news", newsAgent)
    
    // Phase 3: Derivative Analysis
    .addNode("sentiment", sentimentAgent)
    .addNode("competitor", competitorAgent)
    .addNode("valuation", valuationAgent)
    .addNode("risk", riskAgent)
    
    // Phase 4: Thesis Construction
    .addNode("bull", bullAgent)
    .addNode("bear", bearAgent)
    
    // Phase 5: Debate & Critique
    .addNode("redTeam", redTeamAgent)
    .addNode("reflection", reflectionAgent)
    
    // Phase 6: Final Synthesis
    .addNode("judge", judgeAgent)
    .addNode("memo", memoAgent);

  // ---------------------------------------------------------
  // GRAPH EDGE DEFINITIONS (Execution Flow)
  // ---------------------------------------------------------
  
  workflow.addEdge(START, "planner");
  
  // Parallel Fan-Out: Execute Level 1 Data Agents simultaneously
  workflow.addEdge("planner", "research");
  workflow.addEdge("planner", "financial");
  workflow.addEdge("planner", "news");

  // Fan-In to Sentiment
  workflow.addEdge("research", "sentiment");
  workflow.addEdge("news", "sentiment");
  
  // Fan-In to Competitor
  workflow.addEdge("financial", "competitor");
  
  // Fan-In to Valuation
  workflow.addEdge("competitor", "valuation");
  workflow.addEdge("financial", "valuation");
  
  // Fan-In to Risk
  workflow.addEdge("research", "risk");
  workflow.addEdge("news", "risk");

  // Fan-In to Bull Thesis (Parallel Execution)
  workflow.addEdge("sentiment", "bull");
  workflow.addEdge("valuation", "bull");
  workflow.addEdge("risk", "bull");

  // Fan-In to Bear Thesis (Parallel Execution)
  workflow.addEdge("sentiment", "bear");
  workflow.addEdge("valuation", "bear");
  workflow.addEdge("risk", "bear");

  // Red Team must wait for BOTH theses to complete
  workflow.addEdge("bull", "redTeam");
  workflow.addEdge("bear", "redTeam");
  
  // Reflection analyzes the critique
  workflow.addEdge("redTeam", "reflection");

  // ---------------------------------------------------------
  // CONDITIONAL ROUTING (The Debate Loop)
  // ---------------------------------------------------------
  workflow.addConditionalEdges("reflection", (state: IGraphState) => {
    if (state.debate_status === "iterate") {
      // Loop back to regenerate theses. LangGraph JS supports arrays for parallel conditional routing.
      return ["bull", "bear"]; 
    }
    return "judge"; // Break loop and proceed to verdict
  });

  workflow.addEdge("judge", "memo");
  workflow.addEdge("memo", END);

  return workflow.compile();
};

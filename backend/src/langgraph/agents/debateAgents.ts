import { ChatOpenAI } from "@langchain/openai";
import { IGraphState } from "../state/graphState";
import { z } from "zod";

export async function bullAgent(state: IGraphState): Promise<Partial<IGraphState>> {
  const llm = new ChatOpenAI({ modelName: "gpt-4-turbo", temperature: 0.4 });
  const prompt = `You are a Growth Equity Portfolio Manager constructing the absolute best-case investment thesis for ${state.ticker}.
Financials: ${JSON.stringify(state.financial_metrics)}
Valuation: ${JSON.stringify(state.valuation)}
Sentiment: ${JSON.stringify(state.sentiment)}
Emphasize TAM expansion, operating leverage, and competitive advantages. Output a highly convincing Bull Case markdown document.`;
  try {
    const result = await llm.invoke([{ role: "system", content: prompt }]);
    return { bull_thesis: result.content as string };
  } catch (error: any) {
    return { errors: [`Bull Error: ${error.message}`] };
  }
}

export async function bearAgent(state: IGraphState): Promise<Partial<IGraphState>> {
  const llm = new ChatOpenAI({ modelName: "gpt-4-turbo", temperature: 0.4 });
  const prompt = `You are a Short Seller constructing the absolute worst-case investment thesis for ${state.ticker}.
Risks: ${JSON.stringify(state.risk_matrix)}
Valuation: ${JSON.stringify(state.valuation)}
Competitors: ${JSON.stringify(state.competitor_data)}
Emphasize valuation premiums, slowing growth, rising competition, and macro headwinds. Output a highly convincing Bear Case markdown document.`;
  try {
    const result = await llm.invoke([{ role: "system", content: prompt }]);
    return { bear_thesis: result.content as string };
  } catch (error: any) {
    return { errors: [`Bear Error: ${error.message}`] };
  }
}

export async function redTeamAgent(state: IGraphState): Promise<Partial<IGraphState>> {
  const llm = new ChatOpenAI({ modelName: "gpt-4-turbo", temperature: 0.2 });
  const prompt = `You are a skeptical Forensic Analyst. Critique both the Bull and Bear theses for ${state.ticker}.
Bull Case: ${state.bull_thesis}
Bear Case: ${state.bear_thesis}
Raw Data: ${JSON.stringify(state.financial_metrics)}
Identify logical fallacies, confirmation bias, or overly optimistic/pessimistic projections. Output a critical markdown report.`;
  try {
    const result = await llm.invoke([{ role: "system", content: prompt }]);
    return { red_team_critique: result.content as string };
  } catch (error: any) {
    return { errors: [`Red Team Error: ${error.message}`] };
  }
}

export async function reflectionAgent(state: IGraphState): Promise<Partial<IGraphState>> {
  const llm = new ChatOpenAI({ modelName: "gpt-4-turbo", temperature: 0 }).withStructuredOutput(z.object({
    status: z.enum(["iterate", "conclude"]),
    reasoning: z.string()
  }));
  const prompt = `You are the Debate Moderator reviewing the Red Team's critique.
Critique: ${state.red_team_critique}
Iteration Count: ${state.debate_iteration}

If the flaws are fatal and iteration < 3, return "iterate" so Bull/Bear can revise.
If arguments are sound or iteration >= 3, return "conclude" to proceed to Judge.`;
  try {
    const result = await llm.invoke([{ role: "system", content: prompt }]);
    return { debate_status: result.status, debate_iteration: 1 }; 
  } catch (error: any) {
    return { errors: [`Reflection Error: ${error.message}`], debate_status: "conclude" };
  }
}

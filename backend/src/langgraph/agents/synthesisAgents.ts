import { ChatOpenAI } from "@langchain/openai";
import { IGraphState } from "../state/graphState";
import { z } from "zod";

export async function judgeAgent(state: IGraphState): Promise<Partial<IGraphState>> {
  const llm = new ChatOpenAI({ modelName: "gpt-4-turbo", temperature: 0.1 }).withStructuredOutput(z.object({
    recommendation: z.enum(["INVEST", "HOLD", "PASS"]),
    convictionScore: z.number().min(0).max(10),
    rationale: z.string()
  }));
  const prompt = `You are the Chief Investment Officer making the final verdict on ${state.ticker}.
Bull Case: ${state.bull_thesis}
Bear Case: ${state.bear_thesis}
Red Team Critique: ${state.red_team_critique}
Valuation: ${JSON.stringify(state.valuation)}
Risk: ${JSON.stringify(state.risk_matrix)}

Weigh the evidence, consider margin of safety, and make a definitive decision.`;
  try {
    const final_verdict = await llm.invoke([{ role: "system", content: prompt }]);
    return { final_verdict };
  } catch (error: any) {
    return { errors: [`Judge Error: ${error.message}`] };
  }
}

export async function memoAgent(state: IGraphState): Promise<Partial<IGraphState>> {
  const llm = new ChatOpenAI({ modelName: "gpt-4-turbo", temperature: 0.2 });
  const prompt = `You are an Institutional Publishing Agent formatting the final memo for ${state.ticker}.
Verdict: ${JSON.stringify(state.final_verdict)}
Financials: ${JSON.stringify(state.financial_metrics)}
Valuation: ${JSON.stringify(state.valuation)}

Write a professional Institutional Investment Memo in Markdown with the following headers:
# Executive Summary
# Valuation Analysis
# Investment Thesis (Bull & Bear Summary)
# Key Risks`;
  try {
    const result = await llm.invoke([{ role: "system", content: prompt }]);
    return { memo: result.content as string };
  } catch (error: any) {
    return { errors: [`Memo Error: ${error.message}`] };
  }
}

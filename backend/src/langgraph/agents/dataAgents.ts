import { ChatOpenAI } from "@langchain/openai";
import { IGraphState } from "../state/graphState";
import { z } from "zod";

export async function plannerAgent(state: IGraphState): Promise<Partial<IGraphState>> {
  const llm = new ChatOpenAI({ modelName: "gpt-4-turbo", temperature: 0 }).withStructuredOutput(z.object({
    steps: z.array(z.string()),
    focusAreas: z.array(z.string()),
    requiredAgents: z.array(z.string())
  }));
  const prompt = `You are the Lead Portfolio Manager orchestrating a deep dive on ${state.ticker}.
User request: ${state.user_request}
Output the steps, focus areas, and required specialized agents.`;
  try {
    const plan = await llm.invoke([{ role: "system", content: prompt }]);
    return { plan };
  } catch (error: any) {
    return { errors: [`Planner Error: ${error.message}`] };
  }
}

export async function researchAgent(state: IGraphState): Promise<Partial<IGraphState>> {
  const llm = new ChatOpenAI({ modelName: "gpt-4-turbo", temperature: 0.1 }).withStructuredOutput(z.object({
    businessOverview: z.string(),
    keyProducts: z.array(z.string()),
    supplyChainDependencies: z.array(z.string()),
    managementGuidance: z.string()
  }));
  const prompt = `You are a Fundamental Equity Analyst researching ${state.ticker}.
Extract core business drivers, supply chain dependencies, and management guidance based on recent 10-K and 10-Q filings.`;
  try {
    const research_data = await llm.invoke([{ role: "system", content: prompt }]);
    return { research_data };
  } catch (error: any) {
    return { errors: [`Research Error: ${error.message}`] };
  }
}

export async function financialAgent(state: IGraphState): Promise<Partial<IGraphState>> {
  const llm = new ChatOpenAI({ modelName: "gpt-4-turbo", temperature: 0 }).withStructuredOutput(z.object({
    revenueGrowth: z.number(),
    grossMargin: z.number(),
    operatingMargin: z.number(),
    freeCashFlow: z.number(),
    totalDebt: z.number()
  }));
  const prompt = `You are a Quantitative Data Engineer. Retrieve and structure key financial metrics for ${state.ticker}. Estimate current trailing twelve months metrics based on your knowledge if live API is mocked.`;
  try {
    const financial_metrics = await llm.invoke([{ role: "system", content: prompt }]);
    return { financial_metrics };
  } catch (error: any) {
    return { errors: [`Financial Error: ${error.message}`] };
  }
}

export async function newsAgent(state: IGraphState): Promise<Partial<IGraphState>> {
  const llm = new ChatOpenAI({ modelName: "gpt-4-turbo", temperature: 0.2 }).withStructuredOutput(z.object({
    headlines: z.array(z.string()),
    macroEvents: z.array(z.string()),
    microEvents: z.array(z.string())
  }));
  const prompt = `You are a Market News Aggregator. Summarize the most critical recent news and events (macro and micro) affecting ${state.ticker}.`;
  try {
    const result = await llm.invoke([{ role: "system", content: prompt }]);
    return { news_data: [{ headlines: result.headlines, macro: result.macroEvents, micro: result.microEvents }] };
  } catch (error: any) {
    return { errors: [`News Error: ${error.message}`] };
  }
}

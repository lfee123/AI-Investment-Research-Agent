import { ChatOpenAI } from "@langchain/openai";
import { IGraphState } from "../state/graphState";
import { z } from "zod";

export async function sentimentAgent(state: IGraphState): Promise<Partial<IGraphState>> {
  const llm = new ChatOpenAI({ modelName: "gpt-4-turbo", temperature: 0 }).withStructuredOutput(z.object({
    sentimentScore: z.number().describe("Score from -1.0 to 1.0"),
    momentum: z.string(),
    keyDrivers: z.array(z.string())
  }));
  const prompt = `You are a Behavioral Finance Analyst analyzing ${state.ticker}.
Based on recent news: ${JSON.stringify(state.news_data)}
And research: ${JSON.stringify(state.research_data)}
Determine the market sentiment score (-1.0 to 1.0), momentum vector, and key drivers.`;
  try {
    const sentiment = await llm.invoke([{ role: "system", content: prompt }]);
    return { sentiment };
  } catch (error: any) {
    return { errors: [`Sentiment Error: ${error.message}`] };
  }
}

export async function competitorAgent(state: IGraphState): Promise<Partial<IGraphState>> {
  const llm = new ChatOpenAI({ modelName: "gpt-4-turbo", temperature: 0 }).withStructuredOutput(z.object({
    primaryPeers: z.array(z.string()),
    comparativeMultiples: z.record(z.number()),
    competitiveAdvantage: z.string()
  }));
  const prompt = `You are an Industry Specialist analyzing ${state.ticker}.
Financials: ${JSON.stringify(state.financial_metrics)}
Identify primary peers and comparative metrics.`;
  try {
    const competitor_data = await llm.invoke([{ role: "system", content: prompt }]);
    return { competitor_data };
  } catch (error: any) {
    return { errors: [`Competitor Error: ${error.message}`] };
  }
}

export async function valuationAgent(state: IGraphState): Promise<Partial<IGraphState>> {
  const llm = new ChatOpenAI({ modelName: "gpt-4-turbo", temperature: 0 }).withStructuredOutput(z.object({
    priceTarget: z.number(),
    impliedUpside: z.number(),
    waccAssumption: z.number(),
    valuationMethod: z.string()
  }));
  const prompt = `You are a Senior Quant Valuator analyzing ${state.ticker}.
Financials: ${JSON.stringify(state.financial_metrics)}
Peers: ${JSON.stringify(state.competitor_data)}
Calculate the intrinsic value using DCF and comparable multiples.`;
  try {
    const valuation = await llm.invoke([{ role: "system", content: prompt }]);
    return { valuation };
  } catch (error: any) {
    return { errors: [`Valuation Error: ${error.message}`] };
  }
}

export async function riskAgent(state: IGraphState): Promise<Partial<IGraphState>> {
  const llm = new ChatOpenAI({ modelName: "gpt-4-turbo", temperature: 0 }).withStructuredOutput(z.object({
    valueAtRisk: z.number(),
    blackSwanVulnerabilities: z.array(z.string()),
    macroRisks: z.array(z.string()),
    supplyChainRisks: z.array(z.string())
  }));
  const prompt = `You are the Chief Risk Officer evaluating ${state.ticker}.
Research: ${JSON.stringify(state.research_data)}
News: ${JSON.stringify(state.news_data)}
Identify downside risks, supply chain concentrations, and calculate a conceptual VaR.`;
  try {
    const risk_matrix = await llm.invoke([{ role: "system", content: prompt }]);
    return { risk_matrix };
  } catch (error: any) {
    return { errors: [`Risk Error: ${error.message}`] };
  }
}

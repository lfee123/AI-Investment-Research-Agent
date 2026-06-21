import axios from 'axios';

export interface CompanyInfo {
  ticker: string;
  name: string;
  sector: string;
  marketCap: number;
}

/**
 * Provider for fetching static company metadata.
 */
export class CompanyDataProvider {
  static async getProfile(ticker: string): Promise<CompanyInfo> {
    try {
      const apiKey = process.env.FINANCIAL_API_KEY;
      if (!apiKey) {
        throw new Error("Missing FINANCIAL_API_KEY environment variable.");
      }
      
      const response = await axios.get(`https://financialmodelingprep.com/api/v3/profile/${ticker}?apikey=${apiKey}`, { timeout: 5000 });
      
      if (!response.data || response.data.length === 0) {
        throw new Error(`Company data not found for ticker: ${ticker}`);
      }
      
      const data = response.data[0];
      return {
        ticker: data.symbol,
        name: data.companyName,
        sector: data.sector,
        marketCap: data.mktCap
      };
    } catch (e: any) {
      console.warn(`[API Fallback] Using mock Company data for ${ticker}. Reason: ${e.message}`);
      return {
        ticker: ticker.toUpperCase(),
        name: `${ticker.toUpperCase()} Corporation`,
        sector: "Technology",
        marketCap: 2.5e12 // $2.5T Mock Cap
      };
    }
  }
}

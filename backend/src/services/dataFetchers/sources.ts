import axios from 'axios';
import { calculateReliabilityScore } from './validation';

/**
 * Provider for extracting raw unstructured text from SEC EDGAR filings.
 */
export class ResearchSourcesProvider {
  /**
   * Fetches SEC EDGAR links to recent 10-K and 10-Q documents.
   * Utilizes SEC's open API via CIK resolution.
   */
  static async getSECFilings(ticker: string) {
    try {
      // The SEC explicitly requires a declared User-Agent string to prevent blocking
      const userAgent = process.env.SEC_USER_AGENT || "AlphaMindAI admin@alphamind.ai";
      
      // Step 1: Map ticker to CIK
      const tickersRes = await axios.get("https://www.sec.gov/files/company_tickers.json", {
        headers: { "User-Agent": userAgent },
        timeout: 5000
      });
      
      let cik = "";
      for (const key in tickersRes.data) {
        if (tickersRes.data[key].ticker === ticker.toUpperCase()) {
          cik = tickersRes.data[key].cik_str.toString().padStart(10, '0');
          break;
        }
      }

      if (!cik) throw new Error(`CIK not found in SEC registry for ticker ${ticker}`);

      // Step 2: Fetch recent submissions using the CIK
      const subRes = await axios.get(`https://data.sec.gov/submissions/CIK${cik}.json`, {
        headers: { "User-Agent": userAgent },
        timeout: 5000
      });

      const filings = subRes.data.filings.recent;
      const results = [];
      
      // Filter for fundamental filings
      for (let i = 0; i < filings.form.length; i++) {
        const formType = filings.form[i];
        if (formType === "10-K" || formType === "10-Q") {
          const accessionNumber = filings.accessionNumber[i].replace(/-/g, "");
          const primaryDoc = filings.primaryDocument[i];
          const url = `https://www.sec.gov/Archives/edgar/data/${cik}/${accessionNumber}/${primaryDoc}`;
          
          results.push({
            title: `SEC Form ${formType}`,
            url,
            publishedAt: new Date(filings.filingDate[i]),
            reliabilityScore: calculateReliabilityScore({
              title: `SEC Form ${formType}`,
              url,
              sourceType: 'FILING',
              publishedAt: new Date(filings.filingDate[i])
            })
          });
          
          // Limit to most recent 5 to prevent LLM context exhaustion
          if (results.length >= 5) break; 
        }
      }
      return results;
    } catch (e: any) {
      console.warn(`[API Fallback] Using mock SEC data for ${ticker}. Reason: ${e.message}`);
      const mockUrl = "https://www.sec.gov/mock-10k";
      return [
        {
          title: "SEC Form 10-K",
          url: mockUrl,
          publishedAt: new Date(),
          reliabilityScore: calculateReliabilityScore({
            title: "SEC Form 10-K",
            url: mockUrl,
            sourceType: 'FILING',
            publishedAt: new Date()
          })
        }
      ];
    }
  }
}

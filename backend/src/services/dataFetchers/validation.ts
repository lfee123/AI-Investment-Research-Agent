export interface SourceMetaData {
  title: string;
  url: string;
  sourceType: 'FILING' | 'TRANSCRIPT' | 'NEWS' | 'ALTERNATIVE_DATA' | 'UNKNOWN';
  publishedAt: Date;
}

/**
 * Validates that a source URL is secure and correctly formatted.
 */
export function validateSource(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:'; // Only allow secure sources
  } catch {
    return false;
  }
}

/**
 * Calculates a probabilistic reliability score for a data source.
 * Weights domain authority, source classification, and temporal freshness.
 */
export function calculateReliabilityScore(source: SourceMetaData): number {
  if (!validateSource(source.url)) return 0.0;

  let score = 0.5; // Baseline assumed neutrality

  // 1. Domain Authority Weighting
  const domain = new URL(source.url).hostname.toLowerCase();
  
  if (domain.includes("sec.gov")) {
    score += 0.45; // Regulatory filings are highly reliable
  } else if (domain.includes("bloomberg.com") || domain.includes("reuters.com") || domain.includes("wsj.com")) {
    score += 0.35; // Tier 1 Financial Journalism
  } else if (domain.includes("seekingalpha.com") || domain.includes("motleyfool.com")) {
    score += 0.10; // Retail/Blog opinions have low authority
  } else {
    score += 0.05; // Standard publisher
  }

  // 2. Data Type Classification
  if (source.sourceType === 'FILING') {
    score += 0.04; // Statutory reporting
  } else if (source.sourceType === 'TRANSCRIPT') {
    score += 0.03; // Verbatim management statements
  }

  // 3. Temporal Freshness Decay
  const daysOld = (new Date().getTime() - source.publishedAt.getTime()) / (1000 * 3600 * 24);
  
  if (daysOld > 365) {
    score -= 0.15; // Extremely stale data penalization
  } else if (daysOld > 90) {
    score -= 0.05; // Previous quarter penalization
  }

  // Clamp strictly between 0.0 and 1.0
  return Math.min(Math.max(score, 0.0), 1.0);
}

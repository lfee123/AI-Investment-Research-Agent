import { z } from 'zod';

export const UserSchema = z.object({
  email: z.string().email("Invalid email format"),
  name: z.string().min(1, "Name is required"),
  role: z.enum(['ANALYST', 'ADMIN']).default('ANALYST'),
});

export const CompanySchema = z.object({
  ticker: z.string().min(1).max(5, "Ticker must be 1-5 characters"),
  name: z.string().min(1, "Company name is required"),
  sector: z.string().min(1, "Sector is required"),
  marketCap: z.number().optional(),
});

export const ResearchRunSchema = z.object({
  companyId: z.string().uuid("Invalid Company ID"),
  userId: z.string().uuid("Invalid User ID"),
  status: z.enum(['PENDING', 'RUNNING', 'COMPLETED', 'FAILED']).default('PENDING'),
});

export const PortfolioHoldingSchema = z.object({
  companyId: z.string().uuid("Invalid Company ID"),
  weight: z.number().min(0).max(1, "Weight must be between 0 and 1"),
});

export const PortfolioSchema = z.object({
  userId: z.string().uuid("Invalid User ID"),
  name: z.string().min(1, "Portfolio name is required"),
  holdings: z.array(PortfolioHoldingSchema).optional(),
});

export const AgentOutputSchema = z.object({
  runId: z.string().uuid("Invalid Run ID"),
  agentType: z.enum(['RESEARCH', 'QUANT', 'RISK', 'SENTIMENT', 'RED_TEAM', 'BULL', 'BEAR', 'JUDGE']),
  outputData: z.record(z.any()), // Represents arbitrary JSON
  confidenceScore: z.number().min(0).max(1).optional(),
});

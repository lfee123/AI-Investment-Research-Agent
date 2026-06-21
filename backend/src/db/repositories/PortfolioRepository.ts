import { prisma } from '../client';
import { PortfolioSchema, PortfolioHoldingSchema } from '../../utils/validation';
import { z } from 'zod';

export class PortfolioRepository {
  /**
   * Create a new empty portfolio for a user.
   */
  static async createPortfolio(userId: string, name: string) {
    const validData = PortfolioSchema.parse({ userId, name });
    return prisma.portfolio.create({
      data: validData,
    });
  }

  /**
   * Fetch a portfolio and its holdings by ID.
   */
  static async getPortfolioById(id: string) {
    return prisma.portfolio.findUnique({
      where: { id },
      include: {
        holdings: {
          include: {
            company: true
          }
        },
        riskAssessments: true
      },
    });
  }

  /**
   * Fetch all portfolios for a user.
   */
  static async getPortfoliosByUser(userId: string) {
    return prisma.portfolio.findMany({
      where: { userId },
      include: {
        holdings: true
      }
    });
  }

  /**
   * Replace all holdings in a portfolio (rebalance).
   */
  static async updateHoldings(portfolioId: string, holdings: z.infer<typeof PortfolioHoldingSchema>[]) {
    // Validate inputs
    const validHoldings = z.array(PortfolioHoldingSchema).parse(holdings);
    
    // Ensure weights sum to ~1.0
    const totalWeight = validHoldings.reduce((sum, h) => sum + h.weight, 0);
    if (Math.abs(totalWeight - 1.0) > 0.001) {
      throw new Error("Portfolio weights must sum to 1.0");
    }

    // Use transaction to clear old holdings and insert new ones
    return prisma.$transaction(async (tx) => {
      await tx.portfolioHolding.deleteMany({
        where: { portfolioId }
      });
      
      return tx.portfolio.update({
        where: { id: portfolioId },
        data: {
          holdings: {
            create: validHoldings.map(h => ({
              companyId: h.companyId,
              weight: h.weight
            }))
          }
        },
        include: { holdings: true }
      });
    });
  }
}

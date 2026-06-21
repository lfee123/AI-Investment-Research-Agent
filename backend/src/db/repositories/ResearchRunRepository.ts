import { prisma } from '../client';
import { ResearchRunSchema } from '../../utils/validation';
import { z } from 'zod';

export class ResearchRunRepository {
  /**
   * Initializes a new research run for a specific company and user.
   */
  static async createRun(data: z.infer<typeof ResearchRunSchema>) {
    const validData = ResearchRunSchema.parse(data);
    return prisma.researchRun.create({
      data: validData,
    });
  }

  /**
   * Fetches a research run including all of its generated sub-artifacts
   * (Agent outputs, sources, scores, memos).
   */
  static async getRunById(id: string) {
    return prisma.researchRun.findUnique({
      where: { id },
      include: {
        agentOutputs: true,
        sources: true,
        investmentScore: true,
        memoReport: true,
      },
    });
  }

  /**
   * Updates the global status of the research run (e.g., RUNNING -> COMPLETED)
   */
  static async updateStatus(id: string, status: 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED') {
    return prisma.researchRun.update({
      where: { id },
      data: { 
        status,
        finishedAt: status === 'COMPLETED' || status === 'FAILED' ? new Date() : null
      },
    });
  }

  /**
   * Save an agent's output to a specific run.
   */
  static async saveAgentOutput(runId: string, agentType: string, outputData: any, confidenceScore?: number) {
    return prisma.agentOutput.create({
      data: {
        runId,
        agentType,
        outputData,
        confidenceScore
      }
    });
  }
}

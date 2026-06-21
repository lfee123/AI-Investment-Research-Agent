import { Request, Response } from 'express';
import { streamResearchWorkflow } from '../../langgraph/orchestrator';

export class StreamingController {
  /**
   * Initializes a LangGraph research workflow and streams events back to the client
   * via Server-Sent Events (SSE).
   */
  static async streamResearch(req: Request, res: Response) {
    const ticker = req.query.ticker as string;
    const request = req.query.request as string;
    const threadId = req.query.threadId as string || Math.random().toString(36).substring(7);

    if (!ticker) {
      return res.status(400).json({ error: "Ticker parameter is required" });
    }

    // 1. Establish SSE HTTP Headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    
    // Disable NGINX/proxy buffering if applicable
    res.setHeader('X-Accel-Buffering', 'no');
    
    // Flush headers to establish connection immediately
    res.flushHeaders();

    // 2. SSE Formatting Utility
    const sendEvent = (event: string, data: any) => {
      res.write(`event: ${event}\n`);
      res.write(`data: ${JSON.stringify(data)}\n\n`);
    };

    sendEvent("START", { 
      message: `Initializing AlphaMind research run for ${ticker}...`, 
      threadId 
    });

    try {
      // 3. Trigger LangGraph streaming generator
      const stream = streamResearchWorkflow(
        ticker.toUpperCase(), 
        request || `Comprehensive fundamental analysis on ${ticker}`, 
        threadId
      );

      for await (const chunk of stream) {
        // chunk represents the partial state outputted by nodes in this iteration
        const nodes = Object.keys(chunk);
        
        for (const node of nodes) {
          const stateUpdate = chunk[node];
          
          // Emit generic Agent Status
          sendEvent("AGENT_STATUS", {
            agent: node,
            status: "completed",
            timestamp: new Date().toISOString()
          });

          // Intercept and emit Errors immediately
          if (stateUpdate.errors && stateUpdate.errors.length > 0) {
            sendEvent("ERROR", { node, errors: stateUpdate.errors });
          }

          // Emit specialized Final Verdict
          if (node === "judge" && stateUpdate.final_verdict) {
            sendEvent("VERDICT", stateUpdate.final_verdict);
          }
          
          // Emit specialized final Memo
          if (node === "memo" && stateUpdate.memo) {
            sendEvent("MEMO", { content: stateUpdate.memo });
          }

          // Emit continuous raw Progress Logs
          sendEvent("PROGRESS", { node, data: stateUpdate });
        }
      }

      sendEvent("END", { status: "success", message: "Research workflow completed." });
    } catch (error: any) {
      console.error("[StreamingController] Error:", error);
      sendEvent("ERROR", { message: "Workflow aborted due to internal server error.", details: error.message });
      sendEvent("END", { status: "failed" });
    } finally {
      // Terminate connection cleanly
      res.end();
    }
  }
}

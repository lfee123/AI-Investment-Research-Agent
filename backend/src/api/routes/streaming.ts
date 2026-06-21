import { Router } from 'express';
import { StreamingController } from '../controllers/StreamingController';

const router = Router();

// Endpoint: GET /api/stream/research?ticker=AAPL&request=Deep+Dive
router.get('/research', StreamingController.streamResearch);

export default router;

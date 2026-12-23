import { Router } from "express";
import { requireAuth } from "../middleware/auth.ts";
import type { Request, Response } from "express";
import { listCompetitions } from "../services/competitionService.ts";

const router: Router = Router();

//only a single route which will show all the competitions 
router.get("/", requireAuth, async (_req: Request, res: Response) => {
  const competitions = await listCompetitions();
  res.status(200).json({ competitions });
});

export default router;


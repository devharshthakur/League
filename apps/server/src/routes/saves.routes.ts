import { Router } from "express";
import { createSave } from "../services/saveService";
import { saveInput, type Save, type SaveInput } from "@league/shared";
import { requireAuth,type AuthRequest } from "../middleware/auth";
import { validate } from "../middleware/validate";
import type { Request,Response } from "express";


const router:Router=Router();


router.post(
  "/",
  requireAuth,
  validate(saveInput),
  async (req: Request, res: Response) => {
    const { user } = req as AuthRequest;
    const { name, competitionId } = req.body as SaveInput;

    const save = await createSave({
      hostUserId: user.id,
      competitionId,
      name,
    });

    res
    .status(201)
    .json({ save });
  },
);

export default router
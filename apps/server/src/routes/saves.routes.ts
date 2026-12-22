import { Router } from "express";
import { createSave, startSave } from "../services/saveService";
import {
  saveInput,
  type SaveInput,
  type JoinSaveInput,
  joinSaveInput,
  startSaveInput,
  type StartSaveInput,
} from "@league/shared";
import { requireAuth, type AuthRequest } from "../middleware/auth";
import { validate } from "../middleware/validate";
import type { Request, Response } from "express";
import { joinSave } from "../services/saveMembersService";

const router: Router = Router();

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

    res.status(201).json({ save });
  },
);

router.post(
  "/joinSave",
  requireAuth,
  validate(joinSaveInput),
  async (req: Request, res: Response) => {
    const { user } = req as AuthRequest;
    const { inviteCode } = req.body as JoinSaveInput;

    const member = await joinSave({ inviteCode, userId: user.id });
    res.status(200).json({ member });
  },
);

router.post("/startSave",requireAuth,
  validate(startSaveInput),
  async (req:Request,res:Response)=>{
    const{user}=req as AuthRequest;
    const{saveId} =req.body as StartSaveInput

    const result = await startSave({ saveId, actorUserId: user.id });

    res.status(200).json(result);
  }
)

export default router;


import { Router } from "express";
import { createSave } from "../services/saveService";
import {
  saveInput,
  saveIdInput,
  type SaveIdInput,
  type Save,
  type SaveInput,
  type JoinSaveInput,
  joinSaveInput,
} from "@league/shared";
import { requireAuth, type AuthRequest } from "../middleware/auth";
import { validate } from "../middleware/validate";
import type { Request, Response } from "express";
import { findByInviteCode } from "../db/queries/save";
import { ApiError } from "../utils/ApiError";
import { addMember } from "../services/saveMembersService";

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

    const save = await findByInviteCode(inviteCode);
    if (save == null) {
      throw new ApiError(404, "Save not founf or not accepting members");
    }

    const member = await addMember({ saveId: save.saveId, userId: user.id });
    res.status(200).json({ member });
  },
);

export default router;

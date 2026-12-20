import { Router } from "express";
import { requireAuth, type AuthRequest } from "../middleware/auth";
import { validate } from "../middleware/validate";
import { saveIdInput,autoSimInput,teamPickInput, type SaveIdInput} from "@league/shared";
import type { Request,Response } from "express";
import { listOfMembers } from "../services/saveMembersService";

const router:Router=Router()

router.post("/listMembers",
    requireAuth,validate(saveIdInput),
    async(req:Request,res:Response)=>{
        const {user}=req as AuthRequest
        const {saveId} = req.body as SaveIdInput
        const members=await listOfMembers({saveId})
         res
         .status(200)
         .json({members})
    }
)

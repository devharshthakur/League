import { createSave,findByInviteCode } from "../db/queries/save";
import { addMember,findMemberById } from "../db/queries/saveMembers";
import { addEvent } from "../db/queries/saveEvent";
import { randomInt } from "node:crypto";


const CHARSET='ABCDEFGHIJKLMNOPQRSTUVWXYZ23456789'

//generating Invite code using 
function generateInviteCode(activeCodes:Set<string>,length=6):string{
let code='';
do{
    code=Array.from({length},()=>CHARSET[randomInt(CHARSET.length)]).join('') 
}while(activeCodes.has(code)) //so that no code is getting repeated
    return code
}



import type { SaveMember } from "@league/shared";
import { insertMember,listMembers,findMemberById,setTeam } from "../db/queries/saveMembers";

export async function addMember(input:{
    saveId:string,
    userId:string,
}):Promise<SaveMember>{

    const {saveId,userId} = input;

    const member=await insertMember(saveId,userId)

    return member
}

export async function listOfMembers(input:{
    saveId:string
}):Promise<SaveMember[]>{
    const {saveId}=input

    const List:SaveMember[]= await listMembers(saveId)

    return List;
}


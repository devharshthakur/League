import type { SaveMember } from "@league/shared";
import { insertMember,listMembers,findMemberById,setTeam } from "../db/queries/saveMembers";
import { ApiError } from "../utils/ApiError";

export async function addMember(input:{
    saveId:string,
    userId:string,
}):Promise<SaveMember|null>{

    //check if the member is laready in the save or not 
        

    const {saveId,userId} = input;
   const memberAlreadyInSave=await findMemberById(saveId,userId)

   if(memberAlreadyInSave!=null){
    throw new ApiError(409,"Already in save")
   }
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




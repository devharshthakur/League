import { PRESET_TEAM, type SaveMember } from "@league/shared";
import { insertMember,listMembers,findMemberById,setTeam,deleteMember, setAutoSim } from "../db/queries/saveMembers.ts";
import { ApiError } from "../utils/ApiError.ts";
import { validateTeamClaim } from "../domain/validation.ts";
import { findSaveById,findCompetitionById } from "../db/queries/save.ts";

export async function addMember(input:{
    saveId:string,
    userId:string,
}):Promise<SaveMember|null>{

    //check if the member is already in the save or not 
        

    const {saveId,userId} = input;
   const memberInSave=await findMemberById(saveId,userId)

   if(memberInSave!=null){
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

export async function removeMember(input:{
    saveId:string,
    userId:string,
}):Promise<SaveMember>{

    const{saveId,userId}=input

    //checking if the member is in the save or not 

    const memberInSave=await findMemberById(saveId,userId)

    if(memberInSave==null){
        throw new ApiError(404,"Member is not in the save")
    }

    const removedMember=await deleteMember(saveId,userId)

    return removedMember
}

export async function enableAutoSim(input:{
    saveId:string,
    userId:string,
    autoSim:true,
}):Promise<SaveMember>{

    const{saveId,userId,autoSim}=input

    const memberInSave=await findMemberById(saveId,userId)
    if(memberInSave==null){
        throw new ApiError(404,"Member doesnt exist in this save")
    }

    const simSet=await setAutoSim(saveId,userId,autoSim)

    return simSet;
}


export async function ChooseTeam(input:{
    saveId:string,
    userId:string,
    teamId:string
}){
    const {saveId,userId,teamId}=input

    const members=await listMembers(saveId)
    //check if the member is already in the save or not before assigning the team to them 
    const save=await findSaveById(saveId)
    if(save==null){
        throw new ApiError(404,"Save doesnt exist ")
    }
    const comp=await findCompetitionById(save.competitionId)
    const rosterNames:string[]=PRESET_TEAM.filter((t)=>t.league==comp?.name).map(t=>t.name)
    const memberInSave=await findMemberById(saveId,userId)

    validateTeamClaim({saveStatus:save.status,userId:userId,teamId:teamId,members:members,roster:rosterNames})
    if(memberInSave==null){
        throw new ApiError(404,"Member is not in this save");
    }

    const TeamSet= await setTeam(saveId,userId,teamId)

    return TeamSet;
}



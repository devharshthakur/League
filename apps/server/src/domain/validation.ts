import { TEAMS_PER_LEAGUE_MAX } from "@league/shared";
import { TEAMS_PER_LEAGUE_MIN } from "@league/shared";
import { error } from "node:console";
import { SAVE_STATUS,MEMBER_STATUS,TIEBREAKERS,RESULT_SOURCES } from "@league/shared";
import { type save_status,type member_status } from "@league/shared";
import type { locales } from "zod/v4/core";
import type { locales } from "zod/v4/core";


//TYPES 
export type Validation_code= "LEAGUE_FULL" | "LEAGUE_TOO_SMALL" |"EMPTY_LOBBY"|"LOBBY_SIZE_EXCEEDED"|"LOBBY_INACTIVE"|"ALREADYINLOBBY"|"ROSTER_PICK_FULL"

//an error class for the validation as we cant use ApiError here as this is domain 

export type Lobbymember={
   userId:string;
   status:member_status,
   teamId:string | null; 
}

export type canJoinInput={
   save_status:save_status;
   userId:string; //the person who wants to join
   members: readonly Lobbymember[];//People who are already in the save
   roster:readonly string[] //the roster of the save
}

export type TeamClaimInput={
   saveStatus:save_status;
   userId:string;
   teamId:string; //not an array because the user will pick only one team 
   members:readonly Lobbymember[];
   roster:readonly string[]; //roster for that particular save
}


//CLASSES
export class ValidationError extends Error{
   readonly code:Validation_code //reason shouldnt change after it is thrown  

   constructor(code:Validation_code,message:string){
      super(message);
      this.name="LeagueRuleError"; 
      this.code=code;
   }
}


 //FUNCTIONS
function validateRosterSize(teamIds: readonly string[]):void{
   if(teamIds.length>TEAMS_PER_LEAGUE_MAX){
      throw new ValidationError("LEAGUE_FULL","league size is full cannot exceed more than 36 teams");
   }

   if(teamIds.length<TEAMS_PER_LEAGUE_MIN){
      throw new ValidationError("LEAGUE_TOO_SMALL","league size is too small atleast 2 needed")
   }
}

function validateLobbyCapacity(members: readonly Lobbymember[],rosterSize:number){
   for(let i=0;i<members.length;i++){
      let activeMemebers:number=0
      if(members[i]?.status=='active'){
         activeMemebers++; //increasing the count of active memebers
      }

      if(activeMemebers<1){
         throw new ValidationError("EMPTY_LOBBY","Empty lobby there should be atleast 1 active member")
      }

      if(activeMemebers>rosterSize){
         throw new ValidationError("LOBBY_SIZE_EXCEEDED","Lobby size is exceeded no of members cannot exceed roster size")
      }
   }
}

function validateCanJoin(Ci:canJoinInput){
   if(Ci.save_status=="archived"){
      throw new ValidationError("LOBBY_INACTIVE","lobby is archived and is not active")
   }
   for(let i=0;i<Ci.members.length;i++){
      let activeMemebers:number=0
      if(Ci.userId==Ci.members[i]?.userId){
         throw new ValidationError("ALREADYINLOBBY","user is already in the lobby") 
      }

      if(Ci.members[i]?.status=="active"){
         activeMemebers++;
      }

      if (activeMemebers==Ci.roster.length){
         throw new ValidationError("ROSTER_PICK_FULL","Roster is full there are no teams left to pick")
      }
   }

   //todo remove members teams count as claimed and never becomes free logic not written yet
}




import { TEAMS_PER_LEAGUE_MAX } from "@league/shared";
import { TEAMS_PER_LEAGUE_MIN } from "@league/shared";
import { error } from "node:console";

export type league_code= "LEAGUE_FULL" | "LEAGUE_TOO_SMALL"

//an error class for the validation as we cant use ApiError here as this is domain 
export class LeagueRuleError extends Error{
   readonly code:league_code //reason shouldnt change after it is thrown  

   constructor(code:league_code,message:string){
      super(message);
      this.name="LeagueRuleError"; 
      this.code=code;
   }
}

function validateLobbySize(users:string[]){
 if(users.length>TEAMS_PER_LEAGUE_MAX){
   throw new LeagueRuleError("LEAGUE_FULL","league is full")
 }

 if(users.length<TEAMS_PER_LEAGUE_MIN){
   throw new LeagueRuleError("LEAGUE_TOO_SMALL","league is too small");
 }
}

function validateRosterSize(teamIds:string[]){
   if(teamIds.length>TEAMS_PER_LEAGUE_MAX){
      throw new LeagueRuleError("LEAGUE_FULL","League is full no more teams can fit")
   }

   if(teamIds.length<TEAMS_PER_LEAGUE_MIN){
      throw new LeagueRuleError("LEAGUE_TOO_SMALL","League is too small atleast 2 teams required")
   }
}

//to check whether there is atleast one member in the lobby
function validateLobbyCapacity(users:string[]){
   if(users.length==0){
      throw new LeagueRuleError("LEAGUE_TOO_SMALL","lobby size is too small atleast one member is required")
   }
}


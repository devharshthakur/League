import { TEAMS_PER_LEAGUE_MAX, type Fixture, type Result, type Tiebreaker } from "@league/shared";
import { TEAMS_PER_LEAGUE_MIN } from "@league/shared";
import console, { error } from "node:console";
import {
  SAVE_STATUS,
  MEMBER_STATUS,
  TIEBREAKERS,
  RESULT_SOURCES,
} from "@league/shared";
import { type save_status, type member_status } from "@league/shared";
import type { locales } from "zod/v4/core";
import { cs } from "zod/locales";
import type { Scalars } from "zod/v3";

//TYPES
export type Validation_code =
  | "LEAGUE_FULL"
  | "LEAGUE_TOO_SMALL"
  | "EMPTY_LOBBY"
  | "LOBBY_SIZE_EXCEEDED"
  | "LOBBY_INACTIVE"
  | "ALREADYINLOBBY"
  | "ROSTER_PICK_FULL"
  | "ROSTER_ABSENT"
  | "SAVE_NOT_LOBBY"
  | "SAVE_ARCHIVED"
  | "MEMBER_WITHOUT_TEAM"
  | "DUPLICATE"
  | "INVALID_TEAM"
  |"OPERATION_NOT_ALLOWED"
  |"INVALID_TRANSITION"
  |"WRONG_CONFIG"
  |"RESULT_ALREADY_EXISTS"
  |"NOT_IN_SEASON"
  |"INVALID_ENTERER"
  |"INACTIVE_USER"
  |"DONT_MATCH"

export type SaveOperations=
  |"join"
  |"pickTeam"
  |"enterResult"
  |"automate"
  |"forceSim"
  |"removeMember";
//an error class for the validation as we cant use ApiError here as this is domain
export type MemeberSnapShot= {
  userId: string;
  status: member_status;
  teamId: string | null; //the team that the member has chosen
};

export type CanJoinInput = {
  save_status: save_status;
  userId: string; //the person who wants to join
  members: readonly MemeberSnapShot[]; //People who are already in the save
  roster: readonly string[]; //the roster of the save
};

export type TeamClaimInput = {
  saveStatus: save_status;
  userId: string;
  teamId: string; //not an array because the user will pick only one team
  members: readonly MemeberSnapShot[];
  roster: readonly string[]; //roster for that particular save
};

export type CanStartInput = {
  saveSatus: save_status;
  hostUserId: string;
  members: readonly MemeberSnapShot[];
  roster: readonly string[];
};

export type Config={
  pointsWin:number;
  pointsLoss:number;
  pointsDraw:number;
  SeasonNumber:number;
  tiebreakers: readonly Tiebreaker[];
}

export type RatingsInput={
  attackRat:number;
  defenseRat:number;
  midfieldRat:number;
}

export type FixtureSnapShot= Pick<Fixture,"fixtureId" | "seasonCompetitionId">

export type ResultDraft =|{
  source:"user";
  homeGoals:number;
  awayGoals:number;
  enterdByUserId:string;
}|
{
  source:"simulated";
  homeGoals:number;
  awayGoals:number;
  enteredByUserId:null;
}

export type ResultEntryInput={
 saveStatus:save_status;
 fixture:FixtureSnapShot;
 currentCompetitionIds: readonly string[];
existingResult:{fixtureId:string}|null;
result:ResultDraft;
enterer:MemeberSnapShot|null ; 
}


//CLASSES
export class ValidationError extends Error {
  readonly code: Validation_code; //reason shouldnt change after it is thrown

  constructor(code: Validation_code, message: string) {
    super(message);
    this.name = "LeagueRuleError";
    this.code = code;
  }
}

//FUNCTIONS
function validateRosterSize(teamIds: readonly string[]): void {
  if (teamIds.length > TEAMS_PER_LEAGUE_MAX) {
    throw new ValidationError(
      "LEAGUE_FULL",
      "league size is full cannot exceed more than 36 teams",
    );
  }

  if (teamIds.length < TEAMS_PER_LEAGUE_MIN) {
    throw new ValidationError(
      "LEAGUE_TOO_SMALL",
      "league size is too small atleast 2 needed",
    );
  }
}

function validateLobbyCapacity(
  members: readonly MemeberSnapShot[],
  rosterSize: number,
) {
  let activeMembers: number = 0;
  for (let i = 0; i < members.length; i++) {
    if (members[i]?.status == "active") {
      activeMembers++; //increasing the count of active memebers
    }

    if (activeMembers > rosterSize) {
      throw new ValidationError(
        "LOBBY_SIZE_EXCEEDED",
        "Lobby size is exceeded no of members cannot exceed roster size",
      );
    }
  }
  if (activeMembers < 1) {
    throw new ValidationError(
      "EMPTY_LOBBY",
      "Empty lobby there should be atleast 1 active member",
    );
  }
}

function validateCanJoin(Ci: CanJoinInput) {
  if (Ci.save_status == "archived"||Ci.save_status=="active") {
    throw new ValidationError(
      "LOBBY_INACTIVE",
      "lobby is archived Or active",
    );
  }
  let activeMembers: number = 0;
  for (let i = 0; i < Ci.members.length; i++) {
    if (Ci.userId == Ci.members[i]?.userId) {
      throw new ValidationError(
        "ALREADYINLOBBY",
        "user is already in the lobby",
      );
    }

    if (Ci.members[i]?.status == "active") {
      activeMembers++;
    }
  }
  if (activeMembers == Ci.roster.length) {
    throw new ValidationError(
      "ROSTER_PICK_FULL",
      "Roster is full there are no teams left to pick",
    );
  }

  //todo remove members teams count as claimed and never becomes free logic not written yet
}

function validationTeamClaim(Ti: TeamClaimInput) {
  //checking if the save status is lobby and not archived
  if (Ti.saveStatus == "archived") {
    throw new ValidationError(
      "LOBBY_INACTIVE",
      "Lobby is inactive it has been archived/closed",
    );
  }
  for (let i = 0; i < Ti.members.length; i++) {
    if (Ti.members[i]?.status != "active") {
      throw new ValidationError("LOBBY_INACTIVE", "Lobby is inactive");
    }
  }

  //checking if the team that the user wants is in the roster or not
  for (let i = 0; i < Ti.roster.length; i++) {
    let teamInRoster: number = 0 | 1; //0 if team is not in roster  & 1 if the team is in the roster
    if (Ti.teamId == Ti.roster[i]) {
      teamInRoster++;
      //checking if the team is already selceted by another member
      for (let j = 0; j < Ti.members.length; i++) {
        if (Ti.teamId == Ti.members[i]?.teamId) {
          throw new ValidationError(
            "ROSTER_PICK_FULL",
            "Roster pick is full the team you have chosen is already assigned to another member",
          );
        }
      }
    }
    if (teamInRoster == 0) {
      throw new ValidationError(
        "ROSTER_ABSENT",
        "roster is absent the team you have slected is not present in the roster",
      );
    }
  }

  //v1 does not allow changes
}

function validateCanStart(Cs: CanStartInput) {
 //storing the roster team ids in an set so that i can compare them to the member teamId
  const validTeamsIds = new Set(Cs.roster);
  if (Cs.saveSatus == "active"){
    throw new ValidationError(
      "SAVE_NOT_LOBBY",
      "Save status is not lobby it is active",
    );
  }

  if (Cs.saveSatus == "archived") {
    throw new ValidationError(
      "SAVE_ARCHIVED",
      "save starus is not lobby it is archived",
    );
  }

  let activeMembers: number = 0;
  for (let i = 0; i < Cs.members.length; i++) {
    if (Cs.hostUserId == Cs.members[i]?.userId) {
      if (Cs.members[i]?.status != "active") {
        throw new ValidationError(
          "LOBBY_INACTIVE",
          "Lobby is inactive because host is removed",
        );
      }
    }

    if (Cs.members[i]?.status == "active") {
      activeMembers++;
    }
    //if the player is active and has not selceted a team yet
    if (Cs.members[i]?.teamId == null && Cs.members[i]?.status == "active") {
      throw new ValidationError(
        "MEMBER_WITHOUT_TEAM",
        "There is a member in this lobby who is without team",
      );
    }
    for (let j = i + 1; j < Cs.members.length ; j++) {
      if (Cs.members[i]?.teamId == Cs.members[j]?.teamId && Cs.members[j]?.status=="active"&& Cs.members[i]?.status=="active") {
        throw new ValidationError(
          "DUPLICATE",
          `${Cs.members[i]?.userId}  &  ${Cs.members[j]?.userId} have chosen the same team(duplicate) it isn not allowed`,
        );
      }
    }
    if ( Cs.members[i]?.status=="active"&&!validTeamsIds.has(Cs.members[i]!.teamId! )) {
      throw new ValidationError(
        "INVALID_TEAM",
        "member team is not valid and doesnt exist in the current roster",
      );
    }
  }

  if (activeMembers < 1) {
    throw new ValidationError(
      "LOBBY_INACTIVE",
      "Lobby is inactive as there is no active member",
    );
  }
}

const ALLOWED_OPERATIONS:Record<save_status,readonly SaveOperations[]>={
   lobby:["join","pickTeam","removeMember"],
   active:["enterResult","automate","forceSim","removeMember"],
   archived:[],
}
function assertOperationAllowed(status:save_status,operation:SaveOperations):void{
   if(!ALLOWED_OPERATIONS[status]?.includes(operation)){
      throw new ValidationError("OPERATION_NOT_ALLOWED",`Cannot ${operation} while the save is ${status}`)
   }
}



const ALLOWED_TRANSITIONS: Record<save_status, readonly save_status[]> = {
  lobby: ["active", "archived"],
  active: ["archived"],
  archived: [],
};

export function assertStatusTransition(
  from: save_status,
  to: save_status,
): void {
  if (!ALLOWED_TRANSITIONS[from]?.includes(to)) {
    throw new ValidationError(
      "INVALID_TRANSITION",
      `Cannot move a save from "${from}" to "${to}"`,
    );
  }
}

function validateSeasonConfig(Cf:Config,){
  if(Cf.pointsWin<Cf.pointsDraw || Cf.pointsWin<Cf.pointsLoss){
    throw new ValidationError("WRONG_CONFIG","Wrong config pointsWin cannot be less than pointsDraw or pointsLoss")
  }
  if(Cf.tiebreakers?.length<0){
    throw new ValidationError("WRONG_CONFIG","Wrong config Tiebreakers rules cannot be empty");
  }

  if(Cf.SeasonNumber<1){
    throw new ValidationError("WRONG_CONFIG","Wrong Config season number cannot < 1")
  }
}


function validateRating(Rt:RatingsInput){
  if(Rt.attackRat<0 || Rt.attackRat>100){
    throw new ValidationError("WRONG_CONFIG","Wrong attack ratings config");;
  }

  if(Rt.defenseRat<0 || Rt.defenseRat>100){
    throw new ValidationError("WRONG_CONFIG","Wrong defense ratings config");
  }

  if(Rt.midfieldRat<0 || Rt.midfieldRat>100){
    throw new ValidationError("WRONG_CONFIG","Wrong midfield ratings config");
  }
}


function validateResultEntry(Re:ResultEntryInput){
if (Re.saveStatus!="active"){
  throw new ValidationError("LOBBY_INACTIVE","Lobby is inactive");
}
if(Re.result.awayGoals<0 || Re.result.homeGoals<0){
  throw new ValidationError("WRONG_CONFIG","Wrong config check goals entry goals should be >=0");
}

const currentCompetitionIds:readonly string[] = Re.currentCompetitionIds

const validSeasonId=currentCompetitionIds.includes(Re.fixture.seasonCompetitionId)

if(!validSeasonId){
  throw new ValidationError("NOT_IN_SEASON","Current Competition is not in current season")
}

if(Re.existingResult!=null){
  throw new ValidationError('RESULT_ALREADY_EXISTS',"Result of this fixture already exists");
}

// if(Re.result.source=="user" && Re.enterer==null){
//   throw new ValidationError("INVALID_ENTERER","Enterer is invalid and doesnt exist on this save")
// }

// if(Re.result.source=="user" && Re.enterer!=null && Re.enterer.status!="active"){
//   throw new ValidationError("INACTIVE_USER","The user who entered the result is Inactive");
// }

// if(Re.result.source=="user" && Re.enterer!=null && Re.enterer.status=="active"){
//   if(Re.result.enterdByUserId!=Re.enterer.userId){
//     throw new ValidationError("")
//   }

if(Re.result.source=="user"){

  if(Re.enterer==null){
    throw new ValidationError("INVALID_ENTERER","Enterer is invalid and doesnt exist on this save");
  }

  if(Re.enterer!=null && Re.enterer.status!="active"){
    throw new ValidationError("INACTIVE_USER","The user who entered the result is Inactive")
  }

  if(Re.result.enterdByUserId!=Re.enterer.userId){
    throw new ValidationError("DONT_MATCH","The enterer user id and the enterdByuserId doesnt match")
  }
}
}





//defining types here 

import type { resultSource, Tiebreaker } from "./constants";

export interface User{
userId:string;
name:string;
email:string;
createdAt:string;
}
export interface UserRecord extends User{
    passwordHash:string;
}

export interface save{
    saveId:string;
    userId:string //FK
    number:number;
    userTeamId:string; //which team has the user selected in that particular save 
    name:string;
}

export interface Season{
    seasonid:string;
    saveId:string; 
    name :string ; 
    number:number;
    label :string;   // eg :- 2025/26 
}

export interface SeasonTeam{
    seasonTeamId:string;
    seasonCompetitionId:string;
     teamid:string;
}



//schema for every competition
export interface Competition{
    competitionId:string;
    name:string;
    isSystem:boolean;
    avatar:string;
    createdAt:string;
}

/* this will define how the competiton will function
as each competition has their own set of rules so that will be taken 
care of inside this schema */
export interface SeasonCompetiotion{
    seasonCompetitionId:string;//(PK)
    seasonId:string;
    competitionId:string;//(FK)
    name:string;
    pointsWin:number;
    pointsLoose:number;
    pointsDraw:number;
    tieBreaker:Tiebreaker[]//tie breakers rules are different for each league 
}


export interface Team{
    teamId:string;
    name:string;
    attackRating:number;
    defenseRating:number;
    ownerId:string|null//the user id who owns the team 
    //if the team is owned by a user:string
    //if the team is owned by the system ie not owned by user then null
}

export interface fixture{
    fixtureId:string;
    seasonCompetitionId:string; //(FK)
    homeTeamId:string;
    awayTeamId:string;
    leg : 1 | 2 | null;
    matchDay:number;
}



export interface Result{
    id:string;
    fixtureId:string
    homeGoals:number;
    awayGoals:number;
    source:resultSource;
}

export interface StandingRow{
    id:string;
    teamId:string;
    teamName:string;
    goalsScored:number;
    goalsConceded:number;
    goalDiference:number;
    PointsScored:number;
    gamesPlayed:number;
    won:number;
    loss:number;
    draw:number;
}



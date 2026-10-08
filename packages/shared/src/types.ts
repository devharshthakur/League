//defining types here 

import type { ResultSource, Tiebreaker } from "./constants";

export interface User{
userId:string;
name:string;
email:string;
createdAt:string;
}
export interface UserRecord extends User{
    passwordHash:string;
}

export interface Save{
    saveId:string;
    userId:string //FK
    number:number;
    userTeamId:string; //which team has the user selected in that particular save 
    name:string;
    rngSeed :number;
    createdAt:string;
    currentSeasonId:string;
}

export interface Season{
    seasonId:string; //(PK)
    saveId:string; //(FK)
    number:number;
    label :string;   // eg :- 2025/26 
}

export interface SeasonTeam{
    seasonTeamId:string; //(PK) - this means this team playing in this competiton 
    seasonCompetitionId:string; //(FK)
    teamId:string;  //this means this team EXISTS
    attackRating:number; //changed from Team as these rating can change season to season
    defenseRating:number;
}



//schema for every competition
export interface Competition{
    competitionId:string; //(PK)
    name:string;
    avatar:string;
    createdAt:string;
}

/* this will define how the competiton will function
as each competition has their own set of rules so that will be taken 
care of inside this schema */
export interface SeasonCompetition{
    seasonCompetitionId:string;//(PK)
    seasonId:string; //(FK)
    competitionId:string;//(FK)
    pointsWin:number;
    pointsLoss:number;
    pointsDraw:number;
    tiebreaker:Tiebreaker[]//tie breakers rules are different for each league 
}


export interface Team{
    teamId:string;
    name:string;
    //if the team is owned by a user:string
    //if the team is owned by the system ie not owned by user then null
}

export interface Fixture{
    fixtureId:string;
    seasonCompetitionId:string; //(FK)
    homeTeamId:string;
    awayTeamId:string;
    leg : 1 | 2 | null;
    matchday:number;
    createdAt:string;
}



export interface Result{
    fixtureId:string //(FK)    //a unique id not needed as there is fixtureId already that connects to that unique match fixture 
    homeGoals:number;
    awayGoals:number;
    source:ResultSource;
    createdAt:string;
}

export interface StandingRow{
    competitionid:string;  //(FK)
    position:number;
    teamId:string; //(FK)
    teamName:string;
    goalsScored:number;
    goalsConceded:number;
    goalDifference:number;
    pointsScored:number;
    gamesPlayed:number;
    won:number;
    loss:number;
    draw:number;
}



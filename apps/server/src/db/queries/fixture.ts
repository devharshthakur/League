import type { Fixture } from "@league/shared"
import {query} from "../pool.ts"

type RawFixtureRow={
    fixtureid:string,
    seasoncompetitonid:string,
    hometeamid:string,
    awayteamid:string,
    leg:1 | 2| null,
    matchday:number,
    createdat:string,
}

function normalizeFixtureRow(row:RawFixtureRow):Fixture{
    return{
        fixtureId:row.fixtureid,
        seasonCompetitionId:row.seasoncompetitonid,
        homeTeamId:row.hometeamid,
        awayTeamId:row.awayteamid,
        leg:row.leg,
        matchDay:row.matchday,
        createdAt:row.createdat
    }
}


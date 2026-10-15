--001_init.sql

CREATE TABLE users(
    userId uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    email text NOT NULL UNIQUE, 
    passwordHash text NOT NULL,
    createdAt timestamp NOT NULL DEFAULT now()
);


CREATE TABLE team(
    teamId uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    UNIQUE (name),
    attackRating integer NOT NULL,
    midfieldRating integer NOT NULL, 
    defenseRating integer NOT NULL
   
);

CREATE TYPE modes AS ENUM(
    'career',
    'sandbox'
);

CREATE TABLE save(
    saveId uuid  PRIMARY KEY DEFAULT gen_random_uuid(),
    userId uuid NOT NULL,
    number integer NOT NULL,
    FOREIGN KEY (userId) REFERENCES users(userId), --foreign key of users
    UNIQUE(userId, number), --a user's saves are numbered #1, #2, ... so the pair must be unique
    name text NOT NULL,
    mode modes NOT NULL,
    userTeamId uuid NOT NULL,
    FOREIGN KEY (userTeamId) REFERENCES team(teamId),
    rngSeed bigint NOT NULL,
    createdAt timestamptz NOT NULL DEFAULT now(),
    currentSeasonId uuid
);

CREATE TABLE season(
    seasonId uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    saveId uuid NOT NULL,
    FOREIGN KEY (saveId) REFERENCES save(saveId), --foreign key of save
    number integer NOT NULL,
    label text NOT NULL
);

CREATE TABLE competition(
    competitionId uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    UNIQUE(name),
    isSystem boolean NOT NULL,
    avatar text,
    createdAt timestamp NOT NULL DEFAULT now(),
    ownerId uuid REFERENCES users(userId) ON DELETE CASCADE,  --foreign key of user
    CONSTRAINT competition_owner_check
    CHECK((isSystem AND ownerId IS NULL)OR(NOT isSystem AND ownerId IS NOT NULL))
);

CREATE TYPE tiebreakers_rule AS ENUM(
'total_goal_difference',
'goals_scored',
'head_to_head_points',
'head_to_head_goal_diff');  --rules for tiebreakers


CREATE TABLE seasonCompetition(
    seasonCompetitionId uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seasonId uuid NOT NULL,
    FOREIGN KEY (seasonId) REFERENCES season(seasonId),--foreign key of season
    competitionId uuid NOT NULL,
    FOREIGN KEY (competitionId) REFERENCES competition(competitionId),
    UNIQUE(seasonId, competitionId), --a competition can only appear once per season
    pointsWin integer NOT NULL,
    pointsLoss integer NOT NULL,
    pointsDraw integer NOT NULL,
    tiebreakers tiebreakers_rule[] NOT NULL
);

CREATE TABLE seasonTeam(
    seasonTeamId uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seasonCompetitionId uuid NOT NULL,
    FOREIGN KEY (seasonCompetitionId) REFERENCES seasonCompetition(seasonCompetitionId),
    teamId uuid NOT NULL, --foreign key of team
    FOREIGN KEY (teamId) REFERENCES team(teamId),
    UNIQUE(teamId, seasonCompetitionId), --a team can only enter a competition once
    midfieldRating integer NOT NULL,
    defenseRating integer NOT NULL,
    attackRating integer NOT NULL
);

CREATE TYPE leg_num AS ENUM(
    '1',
    '2'
);

CREATE TABLE fixtures(
    fixtureId uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    seasonCompetitionId uuid NOT NULL,
    FOREIGN KEY (seasonCompetitionId) REFERENCES seasonCompetition(seasonCompetitionId),
    homeTeamId uuid NOT NULL,
    FOREIGN KEY (homeTeamId) REFERENCES team(teamId),
    awayTeamId uuid NOT NULL,
    FOREIGN KEY (awayTeamId) REFERENCES team(teamId),
    CHECK(homeTeamId <> awayTeamId), -- TO CHECK WHETHER BOTH THE homeTeam and away teamId are same or not 
    leg leg_num,
    matchDay integer NOT NULL,
    createdAt timestamptz NOT NULL DEFAULT now()
);

CREATE TYPE result_source AS ENUM(
    'user',
    'simulated'
);

CREATE TABLE result(
    fixtureId uuid PRIMARY KEY , --one result per fixture (also makes result entry idempotent)
    FOREIGN KEY (fixtureId) REFERENCES fixtures(fixtureId),
    homeGoals integer NOT NULL,
    awayGoals integer NOT NULL,
    source result_source NOT NULL,
    createdAt timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE session(
    sessionId uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    userId uuid NOT NULL, --foreign key
    FOREIGN KEY (userId) REFERENCES users(userId),
    expiresAt timestamptz NOT NULL,
    createdAt timestamptz NOT NULL DEFAULT now()
)



-- save.currentSeasonId points at season(seasonId), but season.saveId points back at save.
-- The FK can't be declared inline, so it's added here after both tables exist.
ALTER TABLE save
ADD CONSTRAINT save_seasonId_fk
FOREIGN KEY (currentSeasonId) REFERENCES season(seasonId);
--002_indexes.sql

CREATE INDEX IF NOT EXISTS idx_save_user_team_id ON save(userTeamId);

CREATE INDEX IF NOT EXISTS idx_save_current_season_id ON save(currentSeasonId);

CREATE INDEX IF NOT EXISTS idx_season_save_id ON season(saveId);

CREATE INDEX IF NOT EXISTS idx_competition_owner_id ON competition(ownerId) WHERE ownerId IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_fixtures_home_team_id ON fixtures(homeTeamId);

CREATE INDEX IF NOT EXISTS idx_fixtures_away_team_id ON fixtures(awayTeamId);

-- No index on result(fixtureId): fixtureId is the PRIMARY KEY of result,
-- so Postgres already created an index for it. Adding one would be redundant.

CREATE INDEX IF NOT EXISTS idx_fixtures_season_competition_matchday ON fixtures(seasonCompetitionId, matchDay);

CREATE INDEX IF NOT EXISTS idx_season_team_season_competition_id ON seasonTeam(seasonCompetitionId);

CREATE INDEX IF NOT EXISTS idx_season_competition_competition_id ON seasonCompetition(competitionId);

CREATE INDEX IF NOT EXISTS idx_session_user_id ON session(userId)
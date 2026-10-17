--002_indexes.sql

-- save: old idx_save_user_team_id died with save.userTeamId.
-- UNIQUE(hostUserId, number) already serves hostUserId lookups (leftmost prefix),
-- so hostUserId needs no separate index. inviteCode is UNIQUE => already indexed.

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

-- saveMember(saveId) is covered by UNIQUE(saveId, userId) (leftmost prefix);
-- listing a user's memberships (my saves: hosted + joined) needs its own index:
CREATE INDEX IF NOT EXISTS idx_save_member_user_id ON saveMember(userId);

-- latest events of a save for the dashboard / activity feed:
CREATE INDEX IF NOT EXISTS idx_save_event_save_id_created_at ON saveEvent(saveId, createdAt);

-- No idx_session_user_id: the session table was dropped (stateless HMAC cookie sessions).

//points
export const DEFAULT_POINTS_WIN=3
export const DEFAULT_POINTS_LOSS=0
export const DEFAULT_POINTS_DRAW =1;
export const RESULT_SOURCES=["user","simulated"] as const ;
export type ResultSource = (typeof RESULT_SOURCES)[number]
//definig tie breakers
export const TIEBREAKERS=['total_goal_difference','goals_scored','head_to_head_points','head_to_head_goal_diff']as const; 
export type Tiebreaker =(typeof TIEBREAKERS)[number];



export const TEAMS_PER_LEAGUE_MIN=2;
export const TEAMS_PER_LEAGUE_MAX=36;//for champions league as there are 36 teams in champions league 


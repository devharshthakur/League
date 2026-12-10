//points
export const DEFAULT_POINTS_WIN=3
export const DEFAULT_POINTS_LOSS=0
export const DEFAULT_POINTS_DRAW =1;
export const RESULT_SOURCES=["user","simulated"] as const ;
export type ResultSource = (typeof RESULT_SOURCES)[number]
//definig tie breakers
export const TIEBREAKERS=['total_goal_difference','goals_scored','head_to_head_points','head_to_head_goal_diff']as const; 
export type Tiebreaker =(typeof TIEBREAKERS)[number];

export const SAVE_STATUS=['lobby','active','archived']
export type save_status=(typeof SAVE_STATUS)[number];

export const MODES=['career','sandbox'];
export type modes=(typeof MODES)[number];

export const MEMBER_STATUS=['active','removed'];
export type member_status=(typeof MEMBER_STATUS)[number];

export const INVITE_CODE_LENGTH:number=8;
export const INVITE_CODE_ALPHABET="abcdefghjkmnpqrstuvwxyz23456789";

export const alphabet =new Set(INVITE_CODE_ALPHABET);



export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue };

export const TEAMS_PER_LEAGUE_MIN=2;
export const TEAMS_PER_LEAGUE_MAX=36;//for champions league as there are 36 teams in champions league 

export type TeamSeed={
    name:string,
    league:string,
    attackRat:number,
    defenseRat:number,
    midfieldRat:number,
};
//preset teams data
export const PRESET_TEAM:TeamSeed[]=[
    // Premier League
    {name:"Arsenal",league:"Premier League",attackRat:91,defenseRat:89,midfieldRat:90},
    {name:"Aston Villa",league:"Premier League",attackRat:85,defenseRat:83,midfieldRat:84},
    {name:"Bournemouth",league:"Premier League",attackRat:83,defenseRat:81,midfieldRat:82},
    {name:"Brentford",league:"Premier League",attackRat:83,defenseRat:81,midfieldRat:82},
    {name:"Brighton & Hove Albion",league:"Premier League",attackRat:85,defenseRat:83,midfieldRat:84},
    {name:"Chelsea",league:"Premier League",attackRat:84,defenseRat:82,midfieldRat:83},
    {name:"Coventry City",league:"Premier League",attackRat:76,defenseRat:76,midfieldRat:76},
    {name:"Crystal Palace",league:"Premier League",attackRat:82,defenseRat:80,midfieldRat:81},
    {name:"Everton",league:"Premier League",attackRat:80,defenseRat:82,midfieldRat:81},
    {name:"Fulham",league:"Premier League",attackRat:81,defenseRat:79,midfieldRat:80},
    {name:"Hull City",league:"Premier League",attackRat:73,defenseRat:73,midfieldRat:73},
    {name:"Ipswich Town",league:"Premier League",attackRat:77,defenseRat:75,midfieldRat:76},
    {name:"Leeds United",league:"Premier League",attackRat:82,defenseRat:80,midfieldRat:81},
    {name:"Liverpool",league:"Premier League",attackRat:86,defenseRat:84,midfieldRat:85},
    {name:"Manchester City",league:"Premier League",attackRat:90,defenseRat:88,midfieldRat:89},
    {name:"Manchester United",league:"Premier League",attackRat:84,defenseRat:82,midfieldRat:83},
    {name:"Newcastle United",league:"Premier League",attackRat:84,defenseRat:82,midfieldRat:83},
    {name:"Nottingham Forest",league:"Premier League",attackRat:79,defenseRat:81,midfieldRat:80},
    {name:"Sunderland",league:"Premier League",attackRat:78,defenseRat:76,midfieldRat:77},
    {name:"Tottenham Hotspur",league:"Premier League",attackRat:81,defenseRat:79,midfieldRat:80},
    // La Liga
    {name:"Athletic Club",league:"La Liga",attackRat:78,defenseRat:80,midfieldRat:79},
    {name:"Atlético de Madrid",league:"La Liga",attackRat:83,defenseRat:85,midfieldRat:84},
    {name:"CA Osasuna",league:"La Liga",attackRat:76,defenseRat:78,midfieldRat:77},
    {name:"Celta Vigo",league:"La Liga",attackRat:79,defenseRat:77,midfieldRat:78},
    {name:"Deportivo Alavés",league:"La Liga",attackRat:76,defenseRat:78,midfieldRat:77},
    {name:"Elche CF",league:"La Liga",attackRat:76,defenseRat:76,midfieldRat:76},
    {name:"FC Barcelona",league:"La Liga",attackRat:91,defenseRat:87,midfieldRat:89},
    {name:"Getafe CF",league:"La Liga",attackRat:75,defenseRat:77,midfieldRat:76},
    {name:"Levante UD",league:"La Liga",attackRat:77,defenseRat:75,midfieldRat:76},
    {name:"Málaga CF",league:"La Liga",attackRat:75,defenseRat:75,midfieldRat:75},
    {name:"Racing Santander",league:"La Liga",attackRat:75,defenseRat:75,midfieldRat:75},
    {name:"Rayo Vallecano",league:"La Liga",attackRat:79,defenseRat:77,midfieldRat:78},
    {name:"RC Deportivo",league:"La Liga",attackRat:77,defenseRat:75,midfieldRat:76},
    {name:"RCD Espanyol",league:"La Liga",attackRat:76,defenseRat:76,midfieldRat:76},
    {name:"Real Betis",league:"La Liga",attackRat:82,defenseRat:80,midfieldRat:81},
    {name:"Real Madrid",league:"La Liga",attackRat:88,defenseRat:86,midfieldRat:87},
    {name:"Real Sociedad",league:"La Liga",attackRat:79,defenseRat:79,midfieldRat:79},
    {name:"Sevilla FC",league:"La Liga",attackRat:78,defenseRat:76,midfieldRat:77},
    {name:"Valencia CF",league:"La Liga",attackRat:78,defenseRat:78,midfieldRat:78},
    {name:"Villarreal CF",league:"La Liga",attackRat:81,defenseRat:79,midfieldRat:80},
    // Bundesliga
    {name:"Bayern Munich",league:"Bundesliga",attackRat:91,defenseRat:89,midfieldRat:90},
    {name:"Borussia Dortmund",league:"Bundesliga",attackRat:85,defenseRat:83,midfieldRat:84},
    {name:"RB Leipzig",league:"Bundesliga",attackRat:82,defenseRat:80,midfieldRat:81},
    {name:"VfB Stuttgart",league:"Bundesliga",attackRat:82,defenseRat:80,midfieldRat:81},
    {name:"TSG Hoffenheim",league:"Bundesliga",attackRat:78,defenseRat:76,midfieldRat:77},
    {name:"Bayer Leverkusen",league:"Bundesliga",attackRat:84,defenseRat:82,midfieldRat:83},
    {name:"SC Freiburg",league:"Bundesliga",attackRat:79,defenseRat:81,midfieldRat:80},
    {name:"Eintracht Frankfurt",league:"Bundesliga",attackRat:79,defenseRat:77,midfieldRat:78},
    {name:"FC Augsburg",league:"Bundesliga",attackRat:76,defenseRat:78,midfieldRat:77},
    {name:"Mainz 05",league:"Bundesliga",attackRat:78,defenseRat:78,midfieldRat:78},
    {name:"Union Berlin",league:"Bundesliga",attackRat:74,defenseRat:76,midfieldRat:75},
    {name:"Borussia Mönchengladbach",league:"Bundesliga",attackRat:76,defenseRat:74,midfieldRat:75},
    {name:"Hamburger SV",league:"Bundesliga",attackRat:75,defenseRat:75,midfieldRat:75},
    {name:"1. FC Köln",league:"Bundesliga",attackRat:75,defenseRat:73,midfieldRat:74},
    {name:"Werder Bremen",league:"Bundesliga",attackRat:77,defenseRat:75,midfieldRat:76},
    {name:"Schalke 04",league:"Bundesliga",attackRat:73,defenseRat:75,midfieldRat:74},
    {name:"SV Elversberg",league:"Bundesliga",attackRat:75,defenseRat:75,midfieldRat:75},
    {name:"SC Paderborn",league:"Bundesliga",attackRat:74,defenseRat:76,midfieldRat:75},
    // Serie A
    {name:"Atalanta",league:"Serie A",attackRat:82,defenseRat:78,midfieldRat:80},
    {name:"Bologna",league:"Serie A",attackRat:77,defenseRat:79,midfieldRat:78},
    {name:"Cagliari",league:"Serie A",attackRat:74,defenseRat:76,midfieldRat:75},
    {name:"Como",league:"Serie A",attackRat:81,defenseRat:79,midfieldRat:80},
    {name:"Fiorentina",league:"Serie A",attackRat:78,defenseRat:76,midfieldRat:77},
    {name:"Frosinone",league:"Serie A",attackRat:77,defenseRat:75,midfieldRat:76},
    {name:"Genoa",league:"Serie A",attackRat:73,defenseRat:75,midfieldRat:74},
    {name:"Inter",league:"Serie A",attackRat:87,defenseRat:85,midfieldRat:86},
    {name:"Juventus",league:"Serie A",attackRat:81,defenseRat:83,midfieldRat:82},
    {name:"Lazio",league:"Serie A",attackRat:80,defenseRat:78,midfieldRat:79},
    {name:"Lecce",league:"Serie A",attackRat:73,defenseRat:73,midfieldRat:73},
    {name:"Milan",league:"Serie A",attackRat:82,defenseRat:80,midfieldRat:81},
    {name:"Monza",league:"Serie A",attackRat:75,defenseRat:73,midfieldRat:74},
    {name:"Napoli",league:"Serie A",attackRat:82,defenseRat:80,midfieldRat:81},
    {name:"Parma",league:"Serie A",attackRat:74,defenseRat:74,midfieldRat:74},
    {name:"Roma",league:"Serie A",attackRat:83,defenseRat:81,midfieldRat:82},
    {name:"Sassuolo",league:"Serie A",attackRat:76,defenseRat:76,midfieldRat:76},
    {name:"Torino",league:"Serie A",attackRat:74,defenseRat:76,midfieldRat:75},
    {name:"Udinese",league:"Serie A",attackRat:76,defenseRat:76,midfieldRat:76},
    {name:"Venezia",league:"Serie A",attackRat:74,defenseRat:74,midfieldRat:74},
    // Ligue 1
    {name:"AJ Auxerre",league:"Ligue 1",attackRat:74,defenseRat:74,midfieldRat:74},
    {name:"Angers SCO",league:"Ligue 1",attackRat:72,defenseRat:74,midfieldRat:73},
    {name:"AS Monaco",league:"Ligue 1",attackRat:81,defenseRat:79,midfieldRat:80},
    {name:"ESTAC Troyes",league:"Ligue 1",attackRat:72,defenseRat:72,midfieldRat:72},
    {name:"Le Havre AC",league:"Ligue 1",attackRat:71,defenseRat:73,midfieldRat:72},
    {name:"Le Mans FC",league:"Ligue 1",attackRat:72,defenseRat:72,midfieldRat:72},
    {name:"FC Lorient",league:"Ligue 1",attackRat:76,defenseRat:76,midfieldRat:76},
    {name:"LOSC Lille",league:"Ligue 1",attackRat:79,defenseRat:79,midfieldRat:79},
    {name:"OGC Nice",league:"Ligue 1",attackRat:74,defenseRat:76,midfieldRat:75},
    {name:"Olympique Lyonnais",league:"Ligue 1",attackRat:81,defenseRat:79,midfieldRat:80},
    {name:"Olympique de Marseille",league:"Ligue 1",attackRat:79,defenseRat:77,midfieldRat:78},
    {name:"Paris FC",league:"Ligue 1",attackRat:76,defenseRat:76,midfieldRat:76},
    {name:"Paris Saint-Germain",league:"Ligue 1",attackRat:87,defenseRat:85,midfieldRat:86},
    {name:"RC Lens",league:"Ligue 1",attackRat:81,defenseRat:79,midfieldRat:80},
    {name:"Stade Brestois",league:"Ligue 1",attackRat:74,defenseRat:76,midfieldRat:75},
    {name:"Stade Rennais",league:"Ligue 1",attackRat:78,defenseRat:78,midfieldRat:78},
    {name:"RC Strasbourg",league:"Ligue 1",attackRat:79,defenseRat:77,midfieldRat:78},
    {name:"Toulouse FC",league:"Ligue 1",attackRat:77,defenseRat:75,midfieldRat:76},
    // Liga Portugal Betclic
    {name:"Académico de Viseu",league:"Liga Portugal Betclic",attackRat:68,defenseRat:68,midfieldRat:68},
    {name:"Alverca",league:"Liga Portugal Betclic",attackRat:70,defenseRat:70,midfieldRat:70},
    {name:"Arouca",league:"Liga Portugal Betclic",attackRat:71,defenseRat:71,midfieldRat:71},
    {name:"Benfica",league:"Liga Portugal Betclic",attackRat:83,defenseRat:81,midfieldRat:82},
    {name:"Braga",league:"Liga Portugal Betclic",attackRat:78,defenseRat:76,midfieldRat:77},
    {name:"Casa Pia",league:"Liga Portugal Betclic",attackRat:68,defenseRat:68,midfieldRat:68},
    {name:"Estoril Praia",league:"Liga Portugal Betclic",attackRat:69,defenseRat:69,midfieldRat:69},
    {name:"Estrela da Amadora",league:"Liga Portugal Betclic",attackRat:68,defenseRat:68,midfieldRat:68},
    {name:"Famalicão",league:"Liga Portugal Betclic",attackRat:73,defenseRat:73,midfieldRat:73},
    {name:"Gil Vicente",league:"Liga Portugal Betclic",attackRat:71,defenseRat:71,midfieldRat:71},
    {name:"Marítimo",league:"Liga Portugal Betclic",attackRat:68,defenseRat:68,midfieldRat:68},
    {name:"Moreirense",league:"Liga Portugal Betclic",attackRat:70,defenseRat:70,midfieldRat:70},
    {name:"Nacional",league:"Liga Portugal Betclic",attackRat:67,defenseRat:67,midfieldRat:67},
    {name:"Porto",league:"Liga Portugal Betclic",attackRat:83,defenseRat:81,midfieldRat:82},
    {name:"Rio Ave",league:"Liga Portugal Betclic",attackRat:68,defenseRat:68,midfieldRat:68},
    {name:"Santa Clara",league:"Liga Portugal Betclic",attackRat:70,defenseRat:72,midfieldRat:71},
    {name:"Sporting CP",league:"Liga Portugal Betclic",attackRat:84,defenseRat:82,midfieldRat:83},
    {name:"Vitória de Guimarães",league:"Liga Portugal Betclic",attackRat:71,defenseRat:71,midfieldRat:71},
]

//competition seed data
export type CompetitionSeed={
    name:string,
    avatar:string,
}

export const PRESET_COMPETITION:CompetitionSeed[]=[
    {name:"Premier League",avatar:""},
    {name:"La Liga",avatar:""},
    {name:"Bundesliga",avatar:""},
    {name:"Serie A",avatar:""},
    {name:"Ligue 1", avatar:""},
    {name:"Liga Portugal Betclic", avatar:""},
]

export interface Event {
  _id?: string;
  eventCode: string;
  name: string;
  game: string;
  format: string;
  startDate: string;
  startTime: string;
  location: string;
  playerCap?: number | null;
  registeredPlayerCount?: number;
  totalRegistrations?: number;
  status: string;
  description: string;
  organizer?: any;
}

export interface TournamentMatch {
  _id: string;
  table: number;
  player1: any;
  player2?: any;
  winner?: any;
  isDraw: boolean;
  status: string;
  reportedAt?: string;
}

export interface TournamentRound {
  _id: string;
  roundNumber: number;
  status: string;
  matches: TournamentMatch[];
}

export interface TournamentStanding {
  rank: number;
  playerId: string;
  displayName: string;
  points: number;
  wins: number;
  losses: number;
  draws: number;
  byes: number;
  matchesPlayed: number;
  opponentWinPercentage: number;
}

export interface TournamentOverview {
  event: Event;
  rounds: TournamentRound[];
  standings: TournamentStanding[];
}

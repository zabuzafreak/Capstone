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

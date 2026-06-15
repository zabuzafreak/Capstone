const mongoose = require('mongoose');
const { calculateStandings } = require('./swiss');
const { sortLeaderboardEntries, summarizeLeaderboardStandings } = require('./leaderboardTotals');

const Event = mongoose.model('Event');
const EventRegistration = mongoose.model('EventRegistration');
const EventTournament = mongoose.model('EventTournament');
const LeaderboardEntry = mongoose.model('LeaderboardEntry');

const eventStatusesForLeaderboard = ['active', 'completed'];

const loadPlayers = async (event) => {
  const registrations = await EventRegistration
    .find({
      event: event._id,
      status: { $ne: 'dropped' }
    })
    .populate('player', 'displayName email')
    .exec();

  return registrations.map((registration) => registration.player);
};

const loadTournamentRounds = async (event) => {
  const tournament = await EventTournament
    .findOne({ event: event._id })
    .populate('rounds.matches.player1', 'displayName email')
    .populate('rounds.matches.player2', 'displayName email')
    .populate('rounds.matches.winner', 'displayName email')
    .exec();

  return tournament ? tournament.rounds : [];
};

const serializeEntry = (entry, index) => ({
  rank: index + 1,
  playerId: entry.player && entry.player._id ? entry.player._id.toString() : entry.player.toString(),
  displayName: entry.displayNameSnapshot,
  points: entry.points,
  wins: entry.wins,
  losses: entry.losses,
  draws: entry.draws,
  byes: entry.byes,
  matchesPlayed: entry.matchesPlayed,
  eventsPlayed: entry.eventsPlayed,
  lastCalculatedAt: entry.lastCalculatedAt,
  eventBreakdown: entry.eventBreakdown
});

const buildLeaderboardEntries = async () => {
  const events = await Event
    .find({ status: { $in: eventStatusesForLeaderboard } })
    .exec();
  const eventStandings = [];

  for (const event of events) {
    const players = await loadPlayers(event);
    const rounds = await loadTournamentRounds(event);
    eventStandings.push({ event, standings: calculateStandings(players, rounds) });
  }

  return summarizeLeaderboardStandings(eventStandings);
};

const rebuildLeaderboard = async () => {
  const entries = await buildLeaderboardEntries();
  const calculatedAt = new Date();

  await LeaderboardEntry.deleteMany({});

  if (!entries.length) {
    return [];
  }

  const savedEntries = await LeaderboardEntry.insertMany(entries.map((entry) => ({
    ...entry,
    lastCalculatedAt: calculatedAt
  })));

  return sortLeaderboardEntries(savedEntries).map(serializeEntry);
};

const listLeaderboard = async () => {
  let entries = await LeaderboardEntry
    .find({})
    .sort({ points: -1, wins: -1, displayNameSnapshot: 1 })
    .exec();

  if (!entries.length) {
    return rebuildLeaderboard();
  }

  return entries.map(serializeEntry);
};

module.exports = {
  buildLeaderboardEntries,
  listLeaderboard,
  rebuildLeaderboard
};

const mongoose = require('mongoose');

const Event = mongoose.model('Event');
const EventRegistration = mongoose.model('EventRegistration');
const EventTournament = mongoose.model('EventTournament');
const { calculateStandings, generatePairings } = require('../services/swiss');

const eventCodeFromRequest = (req) => {
  return req.params.eventCode ? req.params.eventCode.trim().toUpperCase() : '';
};

const userIsAdmin = (req) => {
  return req.auth && req.auth.roles && req.auth.roles.includes('admin');
};

const userOwnsEvent = (req, event) => {
  return event.organizer && event.organizer.toString() === req.auth._id;
};

const requireEventAccess = (req, event) => {
  return userIsAdmin(req) || userOwnsEvent(req, event);
};

const findEvent = async (req) => {
  return Event.findOne({ eventCode: eventCodeFromRequest(req) }).exec();
};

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

const loadTournament = async (event) => {
  return EventTournament
    .findOne({ event: event._id })
    .populate('rounds.matches.player1', 'displayName email')
    .populate('rounds.matches.player2', 'displayName email')
    .populate('rounds.matches.winner', 'displayName email')
    .exec();
};

const serializeMatch = (match) => ({
  _id: match._id,
  table: match.table,
  player1: match.player1,
  player2: match.player2,
  winner: match.winner,
  isDraw: match.isDraw,
  status: match.status,
  reportedAt: match.reportedAt
});

const serializeRound = (round) => ({
  _id: round._id,
  roundNumber: round.roundNumber,
  status: round.status,
  matches: round.matches.map(serializeMatch)
});

const standingsForEvent = async (event) => {
  const players = await loadPlayers(event);
  const tournament = await loadTournament(event);
  const rounds = tournament ? tournament.rounds : [];

  return calculateStandings(players, rounds);
};

const standings = async (req, res) => {
  try {
    const event = await findEvent(req);

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    const tournament = await loadTournament(event);
    const eventStandings = await standingsForEvent(event);

    return res.status(200).json({
      event,
      rounds: tournament ? tournament.rounds.map(serializeRound) : [],
      standings: eventStandings
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Could not load standings.' });
  }
};

const createRound = async (req, res) => {
  try {
    const event = await findEvent(req);

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (!requireEventAccess(req, event)) {
      return res.status(403).json({ message: 'Only the event organizer or admin may create pairings.' });
    }

    const players = await loadPlayers(event);
    let tournament = await EventTournament.findOne({ event: event._id }).exec();

    if (!tournament) {
      tournament = new EventTournament({ event: event._id, rounds: [] });
    }

    const activeRound = tournament.rounds.find((round) => round.status === 'active');

    if (activeRound && activeRound.matches.some((match) => match.status !== 'completed')) {
      return res.status(400).json({ message: 'Complete the active round before creating another round.' });
    }

    if (activeRound) {
      activeRound.status = 'completed';
    }

    const pairings = generatePairings(players, tournament.rounds);
    const roundNumber = tournament.rounds.length + 1;

    tournament.rounds.push({
      roundNumber,
      status: pairings.every((match) => match.status === 'completed') ? 'completed' : 'active',
      matches: pairings
    });

    await tournament.save();

    const populatedTournament = await loadTournament(event);
    const createdRound = populatedTournament.rounds.find((round) => round.roundNumber === roundNumber);

    if (event.status === 'published') {
      event.status = 'active';
      await event.save();
    }

    return res.status(201).json(serializeRound(createdRound));
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: err.message || 'Could not create round.' });
  }
};

const reportMatch = async (req, res) => {
  try {
    const event = await findEvent(req);

    if (!event) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    if (!requireEventAccess(req, event)) {
      return res.status(403).json({ message: 'Only the event organizer or admin may report results.' });
    }

    const tournament = await EventTournament.findOne({ event: event._id }).exec();

    if (!tournament) {
      return res.status(404).json({ message: 'Tournament rounds have not been created for this event.' });
    }

    const match = tournament.rounds
      .flatMap((round) => round.matches)
      .find((candidate) => candidate._id.toString() === req.params.matchId);

    if (!match) {
      return res.status(404).json({ message: 'Match not found.' });
    }

    const isDraw = Boolean(req.body.isDraw);
    const winner = req.body.winner ? req.body.winner.toString() : null;
    const playerIds = [match.player1, match.player2]
      .filter(Boolean)
      .map((player) => player.toString());

    if (!isDraw && !winner) {
      return res.status(400).json({ message: 'Winner is required unless the match is a draw.' });
    }

    if (winner && !playerIds.includes(winner)) {
      return res.status(400).json({ message: 'Winner must be one of the paired players.' });
    }

    match.isDraw = isDraw;
    match.winner = isDraw ? null : winner;
    match.status = 'completed';
    match.reportedAt = new Date();

    tournament.rounds.forEach((round) => {
      if (round.matches.every((roundMatch) => roundMatch.status === 'completed')) {
        round.status = 'completed';
      }
    });

    await tournament.save();

    const populatedTournament = await loadTournament(event);
    const updatedMatch = populatedTournament.rounds
      .flatMap((round) => round.matches)
      .find((candidate) => candidate._id.toString() === req.params.matchId);

    return res.status(200).json(serializeMatch(updatedMatch));
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: 'Could not report match result.' });
  }
};

const leaderboard = async (req, res) => {
  try {
    const events = await Event.find({ status: { $in: ['active', 'completed'] } }).exec();
    const playerTotals = new Map();

    for (const event of events) {
      const eventStandings = await standingsForEvent(event);

      eventStandings.forEach((standing) => {
        const current = playerTotals.get(standing.playerId) || {
          playerId: standing.playerId,
          displayName: standing.displayName,
          points: 0,
          wins: 0,
          losses: 0,
          draws: 0,
          eventsPlayed: 0
        };

        current.points += standing.points;
        current.wins += standing.wins;
        current.losses += standing.losses;
        current.draws += standing.draws;
        current.eventsPlayed += (standing.matchesPlayed || standing.points) ? 1 : 0;
        playerTotals.set(standing.playerId, current);
      });
    }

    const leaders = Array.from(playerTotals.values())
      .sort((a, b) => {
        if (b.points !== a.points) {
          return b.points - a.points;
        }

        if (b.wins !== a.wins) {
          return b.wins - a.wins;
        }

        return a.displayName.localeCompare(b.displayName);
      })
      .map((leader, index) => ({ ...leader, rank: index + 1 }));

    return res.status(200).json(leaders);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Could not load leaderboard.' });
  }
};

module.exports = {
  createRound,
  leaderboard,
  reportMatch,
  standings
};

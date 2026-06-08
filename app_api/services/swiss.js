const SCORE = {
  win: 3,
  draw: 1,
  loss: 0,
  bye: 3
};

const idFromValue = (value) => {
  if (!value) {
    return null;
  }

  if (value._id) {
    return value._id.toString();
  }

  return value.toString();
};

const playerId = (player) => idFromValue(player);

const playerName = (player) => player.displayName || player.email || playerId(player);

const emptyRecord = (player) => ({
  player,
  playerId: playerId(player),
  displayName: playerName(player),
  points: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  byes: 0,
  matchesPlayed: 0,
  opponentIds: new Set()
});

const matchPlayers = (match) => {
  const p1 = idFromValue(match.player1);
  const p2 = idFromValue(match.player2);

  return { p1, p2 };
};

const addResultToRecords = (records, match) => {
  if (match.status !== 'completed') {
    return;
  }

  const { p1, p2 } = matchPlayers(match);
  const winner = idFromValue(match.winner);

  if (p1 && !p2) {
    records.get(p1).points += SCORE.bye;
    records.get(p1).wins += 1;
    records.get(p1).byes += 1;
    return;
  }

  if (!p1 || !p2) {
    return;
  }

  const record1 = records.get(p1);
  const record2 = records.get(p2);

  record1.matchesPlayed += 1;
  record2.matchesPlayed += 1;
  record1.opponentIds.add(p2);
  record2.opponentIds.add(p1);

  if (match.isDraw) {
    record1.points += SCORE.draw;
    record2.points += SCORE.draw;
    record1.draws += 1;
    record2.draws += 1;
    return;
  }

  if (winner === p1) {
    record1.points += SCORE.win;
    record1.wins += 1;
    record2.losses += 1;
  } else if (winner === p2) {
    record2.points += SCORE.win;
    record2.wins += 1;
    record1.losses += 1;
  }
};

const buildRecords = (players, rounds) => {
  const records = new Map(players.map((player) => [playerId(player), emptyRecord(player)]));

  rounds.forEach((round) => {
    round.matches.forEach((match) => addResultToRecords(records, match));
  });

  return records;
};

const winPercentage = (record) => {
  if (!record.matchesPlayed) {
    return 0;
  }

  return ((record.wins * SCORE.win) + (record.draws * SCORE.draw)) / (record.matchesPlayed * SCORE.win);
};

const opponentWinPercentage = (record, records) => {
  const opponents = Array.from(record.opponentIds);

  if (!opponents.length) {
    return 0;
  }

  const total = opponents.reduce((sum, opponentId) => {
    return sum + winPercentage(records.get(opponentId));
  }, 0);

  return total / opponents.length;
};

const compareStandings = (a, b) => {
  if (b.points !== a.points) {
    return b.points - a.points;
  }

  if (b.opponentWinPercentage !== a.opponentWinPercentage) {
    return b.opponentWinPercentage - a.opponentWinPercentage;
  }

  if (b.winPercentage !== a.winPercentage) {
    return b.winPercentage - a.winPercentage;
  }

  return a.displayName.localeCompare(b.displayName);
};

const calculateStandings = (players, rounds) => {
  const records = buildRecords(players, rounds);

  return Array.from(records.values())
    .map((record) => ({
      player: record.player,
      playerId: record.playerId,
      displayName: record.displayName,
      points: record.points,
      wins: record.wins,
      losses: record.losses,
      draws: record.draws,
      byes: record.byes,
      matchesPlayed: record.matchesPlayed,
      winPercentage: Number(winPercentage(record).toFixed(4)),
      opponentWinPercentage: Number(opponentWinPercentage(record, records).toFixed(4)),
      opponentIds: Array.from(record.opponentIds)
    }))
    .sort(compareStandings)
    .map((standing, index) => ({
      ...standing,
      rank: index + 1
    }));
};

const hasPlayed = (standing, opponent) => {
  return standing.opponentIds.includes(opponent.playerId);
};

const pickByePlayer = (standings) => {
  return [...standings]
    .reverse()
    .find((standing) => standing.byes === 0) || standings[standings.length - 1];
};

const pairPlayers = (standings) => {
  const pending = [...standings];
  const pairings = [];

  while (pending.length > 1) {
    const player = pending.shift();
    let opponentIndex = pending.findIndex((candidate) => !hasPlayed(player, candidate));

    if (opponentIndex === -1) {
      opponentIndex = 0;
    }

    const opponent = pending.splice(opponentIndex, 1)[0];
    pairings.push({
      player1: player.player,
      player2: opponent.player
    });
  }

  return pairings;
};

const generatePairings = (players, rounds) => {
  if (players.length < 2) {
    throw new Error('At least two players are required to generate Swiss pairings.');
  }

  let standings = calculateStandings(players, rounds);
  const pairings = [];

  if (standings.length % 2 === 1) {
    const byePlayer = pickByePlayer(standings);
    standings = standings.filter((standing) => standing.playerId !== byePlayer.playerId);
    pairings.push({
      player1: byePlayer.player,
      player2: null,
      winner: byePlayer.player,
      isDraw: false,
      status: 'completed'
    });
  }

  pairings.push(...pairPlayers(standings).map((pairing) => ({
    ...pairing,
    winner: null,
    isDraw: false,
    status: 'pending'
  })));

  return pairings.map((pairing, index) => ({
    table: index + 1,
    ...pairing
  }));
};

module.exports = {
  calculateStandings,
  generatePairings
};

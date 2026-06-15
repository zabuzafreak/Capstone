const assert = require('assert');
const { calculateStandings, generatePairings } = require('../app_api/services/swiss');
const { summarizeLeaderboardStandings } = require('../app_api/services/leaderboardTotals');

const player = (id, displayName) => ({
  _id: {
    toString: () => id
  },
  displayName
});

const players = [
  player('p1', 'Aki'),
  player('p2', 'Blair'),
  player('p3', 'Casey'),
  player('p4', 'Devon')
];

const firstRound = {
  roundNumber: 1,
  status: 'completed',
  matches: [
    {
      player1: players[0]._id,
      player2: players[1]._id,
      winner: players[0]._id,
      isDraw: false,
      status: 'completed'
    },
    {
      player1: players[2]._id,
      player2: players[3]._id,
      winner: players[2]._id,
      isDraw: false,
      status: 'completed'
    }
  ]
};

const standings = calculateStandings(players, [firstRound]);
assert.strictEqual(standings[0].points, 3);
assert.strictEqual(standings[0].wins, 1);
assert.strictEqual(standings[2].losses, 1);

const secondRoundPairings = generatePairings(players, [firstRound]);
const rematches = secondRoundPairings.filter((match) => {
  const p1 = match.player1._id.toString();
  const p2 = match.player2 && match.player2._id.toString();

  return (p1 === 'p1' && p2 === 'p2') || (p1 === 'p2' && p2 === 'p1') ||
    (p1 === 'p3' && p2 === 'p4') || (p1 === 'p4' && p2 === 'p3');
});

assert.strictEqual(secondRoundPairings.length, 2);
assert.strictEqual(rematches.length, 0);

const oddPairings = generatePairings(players.slice(0, 3), []);
assert.strictEqual(oddPairings.length, 2);
assert.strictEqual(oddPairings.filter((match) => !match.player2).length, 1);

const populatedRound = {
  roundNumber: 1,
  status: 'completed',
  matches: [
    {
      player1: players[0],
      player2: players[1],
      winner: players[0],
      isDraw: false,
      status: 'completed'
    }
  ]
};

const populatedStandings = calculateStandings(players.slice(0, 2), [populatedRound]);
assert.strictEqual(populatedStandings[0].displayName, 'Aki');
assert.strictEqual(populatedStandings[0].points, 3);

const leaderboardTotals = summarizeLeaderboardStandings([
  {
    event: { _id: 'event1', eventCode: 'DCGO-WED-001' },
    standings: [
      {
        player: players[0],
        playerId: 'p1',
        displayName: 'Aki',
        points: 3,
        wins: 1,
        losses: 0,
        draws: 0,
        byes: 0,
        matchesPlayed: 1
      },
      {
        player: players[1],
        playerId: 'p2',
        displayName: 'Blair',
        points: 0,
        wins: 0,
        losses: 1,
        draws: 0,
        byes: 0,
        matchesPlayed: 1
      }
    ]
  },
  {
    event: { _id: 'event2', eventCode: 'DCGO-WED-002' },
    standings: [
      {
        player: players[0],
        playerId: 'p1',
        displayName: 'Aki',
        points: 1,
        wins: 0,
        losses: 0,
        draws: 1,
        byes: 0,
        matchesPlayed: 1
      },
      {
        player: players[2],
        playerId: 'p3',
        displayName: 'Casey',
        points: 3,
        wins: 1,
        losses: 0,
        draws: 0,
        byes: 0,
        matchesPlayed: 1
      }
    ]
  }
]);

assert.strictEqual(leaderboardTotals[0].displayNameSnapshot, 'Aki');
assert.strictEqual(leaderboardTotals[0].points, 4);
assert.strictEqual(leaderboardTotals[0].eventsPlayed, 2);
assert.strictEqual(leaderboardTotals[0].eventBreakdown.length, 2);
assert.strictEqual(leaderboardTotals[1].displayNameSnapshot, 'Casey');

console.log('Swiss pairing, standings, and leaderboard total tests passed.');

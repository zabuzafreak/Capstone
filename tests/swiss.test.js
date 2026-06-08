const assert = require('assert');
const { calculateStandings, generatePairings } = require('../app_api/services/swiss');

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

console.log('Swiss pairing and standings tests passed.');

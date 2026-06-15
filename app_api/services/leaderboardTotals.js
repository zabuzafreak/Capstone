const hasPlayedInEvent = (standing) => {
  return standing.matchesPlayed > 0 || standing.byes > 0 || standing.points > 0;
};

const emptyEntry = (standing) => ({
  player: standing.player,
  displayNameSnapshot: standing.displayName,
  points: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  byes: 0,
  matchesPlayed: 0,
  eventsPlayed: 0,
  eventBreakdown: []
});

const addStandingToEntry = (entry, event, standing) => {
  entry.displayNameSnapshot = standing.displayName;
  entry.points += standing.points;
  entry.wins += standing.wins;
  entry.losses += standing.losses;
  entry.draws += standing.draws;
  entry.byes += standing.byes;
  entry.matchesPlayed += standing.matchesPlayed;

  if (hasPlayedInEvent(standing)) {
    entry.eventsPlayed += 1;
  }

  entry.eventBreakdown.push({
    event: event._id,
    eventCode: event.eventCode,
    points: standing.points,
    wins: standing.wins,
    losses: standing.losses,
    draws: standing.draws,
    byes: standing.byes,
    matchesPlayed: standing.matchesPlayed
  });
};

const sortLeaderboardEntries = (entries) => entries.sort((a, b) => {
  if (b.points !== a.points) {
    return b.points - a.points;
  }

  if (b.wins !== a.wins) {
    return b.wins - a.wins;
  }

  return a.displayNameSnapshot.localeCompare(b.displayNameSnapshot);
});

const summarizeLeaderboardStandings = (eventStandings) => {
  const playerTotals = new Map();

  eventStandings.forEach(({ event, standings }) => {
    standings.forEach((standing) => {
      const current = playerTotals.get(standing.playerId) || emptyEntry(standing);
      addStandingToEntry(current, event, standing);
      playerTotals.set(standing.playerId, current);
    });
  });

  return sortLeaderboardEntries(Array.from(playerTotals.values()));
};

module.exports = {
  sortLeaderboardEntries,
  summarizeLeaderboardStandings
};

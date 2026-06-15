const Mongoose = require('./db');
const User = require('./user');
const Event = require('./event');
const EventRegistration = require('./eventRegistration');
const EventTournament = require('./eventTournament');
const LeaderboardEntry = require('./leaderboardEntry');
const { rebuildLeaderboard } = require('../services/leaderboard');


const fs = require('fs');
const events = JSON.parse(fs.readFileSync('./data/events.json', 'utf8'));

const seedDB = async() => {
    await EventRegistration.deleteMany({});
    await EventTournament.deleteMany({});
    await LeaderboardEntry.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});

    const organizer = new User({
        email: 'organizer@example.com',
        displayName: 'Test Organizer',
        roles: ['organizer']
    });

    organizer.setPassword('Password123');
    await organizer.save();

    const player = new User({
        email: 'player@example.com',
        displayName: 'Test Player',
        roles: ['player']
    });

    player.setPassword('Password123');
    await player.save();

    const playerTwo = new User({
        email: 'blair@example.com',
        displayName: 'Blair',
        roles: ['player']
    });

    playerTwo.setPassword('Password123');
    await playerTwo.save();

    const playerThree = new User({
        email: 'casey@example.com',
        displayName: 'Casey',
        roles: ['player']
    });

    playerThree.setPassword('Password123');
    await playerThree.save();

    const eventsWithOrganizer = events.map((event) => {
        return {
            ...event,
            status: event.eventCode === 'DCGO-WED-001' ? 'active' : event.status,
            organizer: organizer._id
        };
    });

    const savedEvents = await Event.insertMany(eventsWithOrganizer);
    const activeEvent = savedEvents.find((event) => event.eventCode === 'DCGO-WED-001');
    const registeredPlayers = [player, playerTwo, playerThree];

    await EventRegistration.insertMany(registeredPlayers.map((registeredPlayer) => ({
        event: activeEvent._id,
        player: registeredPlayer._id,
        status: 'checked-in',
        checkedInAt: new Date()
    })));

    activeEvent.registeredPlayerCount = registeredPlayers.length;
    activeEvent.totalRegistrations = registeredPlayers.length;
    await activeEvent.save();

    await EventTournament.create({
        event: activeEvent._id,
        rounds: [
            {
                roundNumber: 1,
                status: 'completed',
                matches: [
                    {
                        table: 1,
                        player1: player._id,
                        player2: playerTwo._id,
                        winner: player._id,
                        isDraw: false,
                        status: 'completed',
                        reportedAt: new Date()
                    },
                    {
                        table: 2,
                        player1: playerThree._id,
                        player2: null,
                        winner: playerThree._id,
                        isDraw: false,
                        status: 'completed',
                        reportedAt: new Date()
                    }
                ]
            }
        ]
    });

    await rebuildLeaderboard();
};

seedDB().then(async () => {
    await Mongoose.connection.close();
    process.exit(0);
});

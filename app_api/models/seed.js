const Mongoose = require('./db');
const User = require('./user');
const Event = require('./event');
const EventRegistration = require('./eventRegistration');
const EventTournament = require('./eventTournament');


const fs = require('fs');
const events = JSON.parse(fs.readFileSync('./data/events.json', 'utf8'));

const seedDB = async() => {
    await EventRegistration.deleteMany({});
    await EventTournament.deleteMany({});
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

    const eventsWithOrganizer = events.map((event) => {
        return {
            ...event,
            organizer: organizer._id
        };
    });

    await Event.insertMany(eventsWithOrganizer);
};

seedDB().then(async () => {
    await Mongoose.connection.close();
    process.exit(0);
});

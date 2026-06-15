const mongoose = require('mongoose');
const readLine = require('readline');

require('dotenv').config();

const host = process.env.DB_HOST || '127.0.0.1';
const dbName = process.env.DB_NAME || 'DCGOWednesdayTCG';
const dbURI = process.env.MONGODB_URI || `mongodb://${host}/${dbName}`;

const connect = () => {
    setTimeout(() => mongoose.connect(dbURI, {
    }), 1000);
}

mongoose.connection.on('connected', () => {
    console.log(`Mongoose connected to ${dbURI}`);
});

mongoose.connection.on('error', err => {
    console.log('Mongoose connection error: ', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('Mongoose disconnected');
});


if(process.platform === 'win32'){
    const r1 = readLine.createInterface({
        input: process.stdin,
        output: process.stdout
    });
}

const gracefulShutdown = (msg) => {
    mongoose.connection.close(() => {
        console.log(`Mongoose disconnected through ${msg}`);
    });
};

process.once('SIGUSR2', () => {
    gracefulShutdown('nodemon restart');
    process.kill(process.pid, 'SIGUSR2');
});

process.on('SIGINT', () => {
    gracefulShutdown('app termination');
    process.exit(0);
});

process.on('SIGTERM', () => {
    gracefulShutdown('app shutdown');
    process.exit(0);
});

connect();

require('./user');
require('./event');
require('./eventRegistration');
require('./eventTournament');
require('./leaderboardEntry');
module.exports = mongoose;

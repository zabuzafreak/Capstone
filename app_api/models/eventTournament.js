const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema(
  {
    table: { type: Number, required: true, min: 1 },
    player1: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    player2: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    winner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    isDraw: { type: Boolean, default: false },
    status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
    reportedAt: { type: Date }
  },
  {
    _id: true
  }
);

const roundSchema = new mongoose.Schema(
  {
    roundNumber: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ['active', 'completed'], default: 'active' },
    matches: [matchSchema]
  },
  {
    _id: true,
    timestamps: true
  }
);

const eventTournamentSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true, unique: true },
    rounds: [roundSchema]
  },
  {
    timestamps: true
  }
);

const EventTournament = mongoose.model('EventTournament', eventTournamentSchema);
module.exports = EventTournament;

const mongoose = require('mongoose');

const eventBreakdownSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    eventCode: { type: String, required: true, uppercase: true, trim: true },
    points: { type: Number, default: 0, min: 0 },
    wins: { type: Number, default: 0, min: 0 },
    losses: { type: Number, default: 0, min: 0 },
    draws: { type: Number, default: 0, min: 0 },
    byes: { type: Number, default: 0, min: 0 },
    matchesPlayed: { type: Number, default: 0, min: 0 }
  },
  {
    _id: false
  }
);

const leaderboardEntrySchema = new mongoose.Schema(
  {
    player: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    displayNameSnapshot: { type: String, required: true, trim: true },
    points: { type: Number, default: 0, min: 0 },
    wins: { type: Number, default: 0, min: 0 },
    losses: { type: Number, default: 0, min: 0 },
    draws: { type: Number, default: 0, min: 0 },
    byes: { type: Number, default: 0, min: 0 },
    matchesPlayed: { type: Number, default: 0, min: 0 },
    eventsPlayed: { type: Number, default: 0, min: 0 },
    eventBreakdown: [eventBreakdownSchema],
    lastCalculatedAt: { type: Date, default: Date.now }
  },
  {
    timestamps: true
  }
);

leaderboardEntrySchema.index({ points: -1, wins: -1, displayNameSnapshot: 1 });

const LeaderboardEntry = mongoose.model('LeaderboardEntry', leaderboardEntrySchema);
module.exports = LeaderboardEntry;

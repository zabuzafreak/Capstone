const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
    {
        eventCode: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
        name: { type: String, required: true, trim: true, index: true },
        game: { type: String, required: true, trim: true },
        format: { type: String, required: true, trim: true },
        startDate: { type: Date, required: true },
        startTime: { type: String, required: true, trim: true },
        location: {type: String, required: true, trim: true },
        playerCap: { type: Number, min: 2, default: null },
        registeredPlayerCount: { type: Number, default: 0, min: 0 },
        totalRegistrations: { type: Number, default: 0, min: 0 },
        status: { type: String, enum: ['draft', 'published', 'active', 'completed', 'cancelled'], default: 'draft'},
        description: { type: String, required: true },
        organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
    },
    {
        timestamps: true
    }
);

//Define Event and export it for use
const Event = mongoose.model('Event', eventSchema);
module.exports = Event;
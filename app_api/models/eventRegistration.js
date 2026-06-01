const mongoose = require('mongoose');

const eventRegistrationSchema = new mongoose.Schema(
    {
        event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
        player: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        status: { type: String, enum: ['registered', 'checked-in', 'dropped'], default: 'registered' },
        checkedInAt: { type: Date }
    },
    {
        timestamps: true
    }
);

//Ensures that a player can only be registred to an event one time
eventRegistrationSchema.index(
    { event: 1, player: 1 }, 
    { unique: true }
);

const EventRegistration = mongoose.model('EventRegistration', eventRegistrationSchema);
module.exports = EventRegistration;
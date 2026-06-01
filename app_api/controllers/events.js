const mongoose = require('mongoose');

const Event = mongoose.model('Event');
const EventRegistration = mongoose.model('EventRegistration');

const eventCodeFromRequest = (req) => {
  return req.params.eventCode ? req.params.eventCode.trim().toUpperCase() : '';
};

const playerCapFromRequest = (req) => {
  if (req.body.playerCap === '' || req.body.playerCap === null || req.body.playerCap === undefined) {
    return null;
  }

  return Number(req.body.playerCap);
};

const eventDataFromRequest = (req) => {
  return {
    eventCode: req.body.eventCode ? req.body.eventCode.trim().toUpperCase() : '',
    name: req.body.name ? req.body.name.trim() : '',
    game: req.body.game ? req.body.game.trim() : '',
    format: req.body.format ? req.body.format.trim() : '',
    startDate: req.body.startDate,
    startTime: req.body.startTime ? req.body.startTime.trim() : '',
    location: req.body.location ? req.body.location.trim() : '',
    playerCap: playerCapFromRequest(req),
    status: req.body.status,
    description: req.body.description ? req.body.description.trim() : ''
  };
};

const userIsAdmin = (req) => {
  return req.auth && req.auth.roles && req.auth.roles.includes('admin');
};


const userOwnsEvent = (req, event) => {
  return event.organizer && event.organizer.toString() === req.auth._id;
};

const eventsList = async(req, res) =>{
    try {
      const events = await Event
        .find({})
        .sort({ startDate: 1 })
        .populate('organizer', 'displayName email')
        .exec();

      return res.status(200).json(events);
    } catch (err) {
      console.error(err);
      return res.status(500).json({
        message: 'Could not load events.'
      })
    }
};

const eventsFindByCode = async (req, res) => {
  try {
    const event = await Event
      .findOne({ eventCode: eventCodeFromRequest(req) })
      .populate('organizer', 'displayName email')
      .exec();

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    return res.status(200).json(event);

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: 'Could not load event.'
    });
  }
};

const eventsAddEvent = async (req, res) => {
  try {
    const eventData = eventDataFromRequest(req);

    if (
      !eventData.eventCode ||
      !eventData.name ||
      !eventData.game ||
      !eventData.format ||
      !eventData.startDate ||
      !eventData.startTime ||
      !eventData.location
    ) {
      return res.status(400).json({
        message: 'Missing required field.'
      });
    }

    const existingEvent = await Event
      .findOne({ eventCode: eventData.eventCode })
      .exec();

    if (existingEvent) {
      return res.status(409).json({
        message: 'An event with that code already exists.'
      });
    }

    const event = new Event({
      ...eventData,
      organizer: req.auth._id
    });

    const savedEvent = await event.save();

    res.status(201).json(savedEvent);
  } catch (err) {
    console.error(err);
    return res.status(400).json({
      message: 'Could not create event.'
    });
  }
};

const eventsUpdateEvent = async (req, res) => {
  try {
    const event = await Event
      .findOne({ eventCode: eventCodeFromRequest(req) })
      .exec();

    if (!event) {
      return res.status(404).json({
        message: 'Event not found.'
      });
    }

    if (!userIsAdmin(req) && !userOwnsEvent(req, event)) {
      return res.status(403).json({
        message: 'Only event organizer or admin may update the event.'
      });
    }

    const eventData = eventDataFromRequest(req);

    event.name = eventData.name || event.name;
    event.game = eventData.game || event.game;
    event.format = eventData.format || event.format;
    event.startDate = eventData.startDate || event.startDate;
    event.startTime = eventData.startTime || event.startTime;
    event.location = eventData.location || event.location;

    if (eventData.playerCap !== undefined) {
      event.playerCap = eventData.playerCap;
    }

    event.status = eventData.status || event.status;
    event.description = eventData.description;

    const savedEvent = await event.save();

    return res.status(200).json(savedEvent);
  } catch (err) {
    console.error(err);
    return res.status(400).json({
      message: 'Could not update event.'
    });
  }
};

const eventsRegisterPlayer = async (req, res) => {
  try {
    const event = await Event
      .findOne({ eventCode: eventCodeFromRequest(req) })
      .exec();

      if (!event) {
        return res.status(404).json({
          message: 'Event not found.'
        });
      }

      if (!['published', 'active'].includes(event.status)) {
        return res.status(400).json({
          message: 'Registration is not open for this event.'
        });
      }

      const registrationCount = await EventRegistration
        .countDocuments({
          event: event._id,
          status: { $ne: 'dropped' }
        })
        .exec();

      if (event.playerCap && registrationCount >= event.playerCap) {
        return res.status(400).json({
          message: 'This event has reached max capacity.'
        });
      }

      const existingRegistration = await EventRegistration
        .findOne({
          event: event._id,
          player: req.auth._id
        })
        .exec();
      
      if (existingRegistration) {
        return res.status(409).json({
          message: 'You are already registered for this event.'
        });
      }

      const registration = new EventRegistration({
        event: event._id,
        player: req.auth._id
      });

      const savedRegistration = await registration.save();

      event.registeredPlayerCount = registrationCount + 1;
      event.totalRegistrations = event.totalRegistrations + 1;
      await event.save();

      return res.status(201).json(savedRegistration);
  } catch (err) {
    console.error(err);
    return res.status(400).json({
      message: 'Could not register for the event.'
    });
  }
};

module.exports = {
    eventsList,
    eventsFindByCode,
    eventsAddEvent,
    eventsUpdateEvent,
    eventsRegisterPlayer
};

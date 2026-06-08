const { expressjwt: jwt } = require('express-jwt');
const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth');
const eventsController = require('../controllers/events');
const tournamentsController = require('../controllers/tournaments');

const requireAuth = jwt({
    secret: process.env.JWT_SECRET,
    algorithms: ['HS256']
})

//Role Checking and Error for Role/Action mismatch
const requireRole = (...allowedRoles) => {
    return (req, res, next) => {
        const userRoles = req.auth && req.auth.roles ? req.auth.roles : [];
        const hasRole = userRoles.some((role) => allowedRoles.includes(role));

        if (!hasRole) {
            return res.status(403).json({
                message: 'You lack the necessary permissions.'
            });
        }

        next();
    };
};

//Auth Routing
router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', requireAuth, authController.me);

router.get('/leaderboard', tournamentsController.leaderboard);


//Events Routing
router
    .route('/events')
    .get(eventsController.eventsList)
    .post(requireAuth, requireRole('organizer', 'admin'), eventsController.eventsAddEvent);

router
    .route('/events/:eventCode')
    .get(eventsController.eventsFindByCode)
    .put(requireAuth, requireRole('organizer', 'admin'), eventsController.eventsUpdateEvent);


//Events Registration Routing
router.post(
    '/events/:eventCode/register',
    requireAuth,
    eventsController.eventsRegisterPlayer
);

router.get(
    '/events/:eventCode/standings',
    tournamentsController.standings
);

router.post(
    '/events/:eventCode/rounds',
    requireAuth,
    requireRole('organizer', 'admin'),
    tournamentsController.createRound
);

router.post(
    '/events/:eventCode/matches/:matchId/result',
    requireAuth,
    requireRole('organizer', 'admin'),
    tournamentsController.reportMatch
);

module.exports = router;

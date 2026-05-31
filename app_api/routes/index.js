const { expressjwt: jwt } = require('express-jwt');
const express = require("express");
const router = express.Router();
const authController = require('../controllers/auth');

const tripsController = require('../controllers/trips');

const auth = jwt({
    secret: process.env.JWT_SECRET,
    algorithms: ['HS256']
})

console.log(tripsController);

router
    .route('/trips')
    .get(tripsController.tripsList)
    .post(auth, tripsController.tripsAddTrip);

router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)
    .put(auth, tripsController.tripsUpdateTrip);

router.post('/register', authController.register);
router.post('/login', authController.login);

module.exports = router;
var express = require('express');
var router = express.Router();
var controller = require('../controllers/leaderboard');

router.get('/', controller.leaderboard);

module.exports = router;

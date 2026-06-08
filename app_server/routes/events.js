var express = require('express');
var router = express.Router();
var controller = require('../controllers/events');

router.get('/', controller.events);
router.get('/:eventCode', controller.eventDetail);

module.exports = router;

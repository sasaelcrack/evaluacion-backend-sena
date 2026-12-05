const express = require('express');
const controller = require('../controllers/report.controller');
const { authenticate } = require('../middleware/authenticate');

const router = express.Router();
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
router.get('/personas', authenticate, asyncRoute(controller.personas));
module.exports = router;

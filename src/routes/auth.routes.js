const express = require('express');
const controller = require('../controllers/auth.controller');
const { validateBody } = require('../middleware/error-handler');
const { authenticate } = require('../middleware/authenticate');

const router = express.Router();
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

router.post('/registro', validateBody, asyncRoute(controller.register));
router.post('/verificar', validateBody, asyncRoute(controller.verifyByEmail));
router.get('/verificar', asyncRoute(controller.verifyByLink));
router.post('/reenviar-verificacion', validateBody, asyncRoute(controller.resendVerification));
router.post('/login', validateBody, asyncRoute(controller.login));
router.get('/google', asyncRoute(controller.beginGoogle));
router.get('/google/callback', asyncRoute(controller.googleCallback));
router.get('/facebook', asyncRoute(controller.beginFacebook));
router.get('/facebook/callback', asyncRoute(controller.facebookCallback));
router.post('/oauth/token', validateBody, asyncRoute(controller.exchangeOAuthCode));
router.get('/oauth/resultado', controller.oauthResult);
router.get('/perfil', authenticate, asyncRoute(controller.profile));
module.exports = router;

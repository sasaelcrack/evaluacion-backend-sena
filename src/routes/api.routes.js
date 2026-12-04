const express = require('express');
const { authenticate } = require('../middleware/authenticate');
const { validateBody } = require('../middleware/error-handler');
const { positiveId } = require('../utils/validation');
const usuarios = require('../services/usuario.service');
const telefonos = require('../services/telefono.service');
const redes = require('../services/red-social.service');
const perfiles = require('../services/perfil-social.service');

const router = express.Router();
const asyncRoute = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
router.use(authenticate);

router.get('/usuarios/activos/completo', asyncRoute(async (_req, res) => res.json(await usuarios.listAllComplete())));
router.get('/usuarios', asyncRoute(async (_req, res) => res.json(await usuarios.listUsers())));
router.get('/usuarios/:id', asyncRoute(async (req, res) => res.json(await usuarios.getUser(positiveId(req.params.id)))));
router.post('/usuarios', validateBody, asyncRoute(async (req, res) => res.status(201).json(await usuarios.createUser(req.body))));
router.put('/usuarios/:id', validateBody, asyncRoute(async (req, res) => res.json(await usuarios.updateUser(positiveId(req.params.id), req.body))));
router.delete('/usuarios/:id', asyncRoute(async (req, res) => res.json(await usuarios.deleteUser(positiveId(req.params.id)))));

router.get('/telefonos', asyncRoute(async (_req, res) => res.json(await telefonos.list())));
router.get('/telefonos/usuario/:usuarioId', asyncRoute(async (req, res) => res.json(await telefonos.listByUser(positiveId(req.params.usuarioId, 'usuarioId')))));
router.post('/telefonos', validateBody, asyncRoute(async (req, res) => res.status(201).json(await telefonos.create(req.body))));
router.put('/telefonos/:id', validateBody, asyncRoute(async (req, res) => res.json(await telefonos.update(positiveId(req.params.id), req.body))));
router.delete('/telefonos/:id', asyncRoute(async (req, res) => res.json(await telefonos.remove(positiveId(req.params.id)))));

router.get('/redes-sociales', asyncRoute(async (_req, res) => res.json(await redes.list())));
router.post('/redes-sociales', validateBody, asyncRoute(async (req, res) => res.status(201).json(await redes.create(req.body))));
router.put('/redes-sociales/:id', validateBody, asyncRoute(async (req, res) => res.json(await redes.update(positiveId(req.params.id), req.body))));
router.delete('/redes-sociales/:id', asyncRoute(async (req, res) => res.json(await redes.remove(positiveId(req.params.id)))));

router.get('/perfiles-sociales', asyncRoute(async (_req, res) => res.json(await perfiles.list())));
router.get('/perfiles-sociales/usuario/:usuarioId', asyncRoute(async (req, res) => res.json(await perfiles.listByUser(positiveId(req.params.usuarioId, 'usuarioId')))));
router.post('/perfiles-sociales', validateBody, asyncRoute(async (req, res) => res.status(201).json(await perfiles.create(req.body))));
router.put('/perfiles-sociales/:redSocialId/:usuarioId', validateBody, asyncRoute(async (req, res) => res.json(await perfiles.update(
  positiveId(req.params.redSocialId, 'redSocialId'), positiveId(req.params.usuarioId, 'usuarioId'), req.body
))));
router.delete('/perfiles-sociales/:redSocialId/:usuarioId', asyncRoute(async (req, res) => res.json(await perfiles.remove(
  positiveId(req.params.redSocialId, 'redSocialId'), positiveId(req.params.usuarioId, 'usuarioId')
))));

module.exports = router;

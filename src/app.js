const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const { notFound, errorHandler } = require('./middleware/error-handler');

const app = express();
const allowedOrigins = (process.env.CORS_ORIGIN || '*').split(',').map((origin) => origin.trim());
app.use(cors({ origin: allowedOrigins.includes('*') ? '*' : allowedOrigins }));
app.use(express.json({ limit: '1mb' }));
app.get('/', (_req, res) => res.status(200).json({ mensaje: 'Servicio de autenticación activo.' }));
app.use('/api/auth', authRoutes);
app.use(notFound);
app.use(errorHandler);
module.exports = app;

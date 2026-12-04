const express = require('express');
const cors = require('cors');

const app = express();
const allowedOrigins = (process.env.CORS_ORIGIN || '*').split(',').map((origin) => origin.trim());

app.use(cors({ origin: allowedOrigins.includes('*') ? '*' : allowedOrigins }));
app.use(express.json());

app.get('/', (_req, res) => {
  res.status(200).json({ mensaje: 'Servicio de gestión de personal activo.' });
});

module.exports = app;

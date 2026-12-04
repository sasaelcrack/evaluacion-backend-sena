require('dotenv').config();
const app = require('./app');
const port = Number(process.env.PORT) || 3001;
app.listen(port, () => console.log(`Servicio de autenticación escuchando en el puerto ${port}.`));

import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import { connectDB, isDbConnected } from './src/config/db.js';
import productRoutes from './src/routes/productRoutes.js';
import brandRoutes from './src/routes/brandRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

// Middlewares
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

// Healthcheck: útil para saber si la API está viva y en qué modo corre.
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    mode: isDbConnected() ? 'mongodb' : 'seed',
  });
});

// Rutas del catálogo
app.use('/api/products', productRoutes);
app.use('/api/brands', brandRoutes);

// 404 para rutas no definidas
app.use((req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

// Manejador de errores central
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Error interno del servidor' });
});

// Conecta a Mongo (si hay MONGO_URI) y luego levanta el servidor.
// En modo seed no hay base de datos: la API igual arranca y sirve los datos seed.
connectDB().finally(() => {
  app.listen(PORT, () => {
    const mode = isDbConnected() ? 'MongoDB' : 'SEED (datos en memoria)';
    console.log(`🚀 API escuchando en http://localhost:${PORT}  [modo: ${mode}]`);
  });
});

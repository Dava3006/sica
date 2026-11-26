import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { config } from './config.js';
import { prisma } from './lib/prisma.js';
import { notFound, errorHandler } from './middleware/error.js';

import authRoutes from './routes/auth.routes.js';
import usersRoutes from './routes/users.routes.js';
import ownersRoutes from './routes/owners.routes.js';
import petsRoutes from './routes/pets.routes.js';
import appointmentsRoutes from './routes/appointments.routes.js';
import { clinicalRouter, vaccinationRouter } from './routes/clinical.routes.js';
import adoptionsRoutes from './routes/adoptions.routes.js';
import inventoryRoutes from './routes/inventory.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import messagesRoutes from './routes/messages.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors());
// El chat acepta audios en base64, por eso este prefijo usa un límite mayor
app.use('/api/messages', express.json({ limit: '8mb' }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'SICA API', time: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/owners', ownersRoutes);
app.use('/api/pets', petsRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/clinical-records', clinicalRouter);
app.use('/api/vaccinations', vaccinationRouter);
app.use('/api/adoptions', adoptionsRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/messages', messagesRoutes);

// En producción sirve el build del frontend desde el mismo servidor
const distDir = path.resolve(__dirname, '../../frontend/dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^\/(?!api).*/, (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use(notFound);
app.use(errorHandler);

const server = app.listen(config.port, () => {
  console.log(`\n  SICA API escuchando en http://localhost:${config.port}`);
  console.log(`  Salud: http://localhost:${config.port}/api/health\n`);
});

const shutdown = async (signal) => {
  console.log(`\n${signal} recibido. Cerrando SICA API...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

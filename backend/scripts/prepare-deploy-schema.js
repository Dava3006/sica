/**
 * Genera una copia del esquema de Prisma con PostgreSQL para producción.
 *
 * En local seguimos usando SQLite (backend/prisma/schema.prisma), pero Render
 * necesita una base persistente. Este script evita duplicar el esquema a mano:
 * lee schema.prisma, cambia el provider y escribe schema.deploy.prisma.
 */
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const source = path.resolve(__dirname, '../prisma/schema.prisma');
const target = path.resolve(__dirname, '../prisma/schema.deploy.prisma');

const databaseUrl = process.env.DATABASE_URL || '';
if (!/^postgres(ql)?:\/\//i.test(databaseUrl)) {
  console.error(
    '\n  DATABASE_URL no apunta a PostgreSQL.\n' +
      '  En producción define una URL como postgresql://usuario:clave@host:5432/base\n',
  );
  process.exit(1);
}

const schema = fs.readFileSync(source, 'utf8');
if (!schema.includes('provider = "sqlite"')) {
  console.error('  No se encontró "provider = \\"sqlite\\"" en prisma/schema.prisma');
  process.exit(1);
}

const deploySchema = schema.replace('provider = "sqlite"', 'provider = "postgresql"');
fs.writeFileSync(target, deploySchema);
console.log('  prisma/schema.deploy.prisma generado con provider "postgresql".');

/**
 * Inicializa la base de producción sin borrar datos existentes.
 *
 * - Si ya hay usuarios, no hace nada (los despliegues siguientes conservan la información).
 * - Si la base está vacía y SEED_DEMO=true, carga los datos de demostración.
 * - Si la base está vacía y no hay SEED_DEMO, crea solo la cuenta de administrador
 *   con ADMIN_EMAIL / ADMIN_PASSWORD / ADMIN_NAME.
 */
import 'dotenv/config';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { prisma } from '../src/lib/prisma.js';

const users = await prisma.user.count();

if (users > 0) {
  console.log(`  La base ya tiene ${users} usuario(s). No se cargan datos iniciales.`);
  await prisma.$disconnect();
  process.exit(0);
}

if (process.env.SEED_DEMO === 'true') {
  console.log('  Base vacía y SEED_DEMO=true: cargando datos de demostración...');
  await prisma.$disconnect();
  await import('../prisma/seed.js');
} else {
  const name = process.env.ADMIN_NAME || 'Administrador SICA';
  const email = (process.env.ADMIN_EMAIL || 'admin@sica.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');

  await prisma.user.create({
    data: {
      name,
      email,
      role: 'ADMIN',
      passwordHash: await bcrypt.hash(password, 10),
    },
  });

  console.log('\n  Cuenta de administrador creada:');
  console.log(`  Correo:     ${email}`);
  if (process.env.ADMIN_PASSWORD) {
    console.log('  Contraseña: (la definida en ADMIN_PASSWORD)');
  } else {
    console.log(`  Contraseña: ${password}`);
    console.log('  Guarda esta contraseña: no se vuelve a mostrar.');
  }
  console.log('  Cambia la contraseña desde /usuarios después de entrar.\n');

  await prisma.$disconnect();
}

/**
 * Borra un usuario de una base SQLite de SICA respetando las relaciones.
 *
 * Uso:
 *   node backend/scripts/borrar-usuario.mjs <email|id> [--db=demo-tunnel.db] [--confirm]
 *
 * Sin --confirm solo muestra el usuario y sus datos relacionados (simulación).
 * Con --confirm elimina la cuenta dentro de una transacción y activa las
 * claves foráneas para que se apliquen Cascade / SetNull del esquema Prisma.
 */
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const prismaDir = path.resolve(__dirname, '..', 'prisma');

const args = process.argv.slice(2);
const target = args.find((arg) => !arg.startsWith('--'));
const dbArg = args.find((arg) => arg.startsWith('--db='))?.slice(5) || 'demo-tunnel.db';
const confirm = args.includes('--confirm');

if (!target) {
  console.error('Falta el email o el id del usuario.');
  console.error('Uso: node backend/scripts/borrar-usuario.mjs <email|id> [--db=demo-tunnel.db] [--confirm]');
  process.exit(1);
}

const dbPath = path.isAbsolute(dbArg) ? dbArg : path.join(prismaDir, dbArg);
const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON');

const user = db
  .prepare('SELECT id, name, email, role, active FROM User WHERE email = ? OR id = ?')
  .get(target, target);

if (!user) {
  console.log(`No existe ningún usuario con "${target}" en ${dbArg}.`);
  db.close();
  process.exit(0);
}

const relations = [
  ['Owner', 'userId'],
  ['Appointment', 'veterinarianId'],
  ['ClinicalRecord', 'veterinarianId'],
  ['Vaccination', 'veterinarianId'],
  ['Conversation', 'tutorId'],
  ['Conversation', 'vetId'],
  ['Message', 'senderId'],
  ['StockMovement', 'userId'],
  ['AdoptionRequest', 'applicantUserId'],
];

const counts = [];
for (const [table, column] of relations) {
  try {
    const total = db
      .prepare(`SELECT COUNT(*) AS n FROM "${table}" WHERE "${column}" = ?`)
      .get(user.id).n;
    if (total > 0) counts.push({ table, column, total });
  } catch {
    /* la tabla no existe en esta base */
  }
}

console.log(`Base de datos: ${dbPath}`);
console.log(`Usuario: ${user.name} <${user.email}> · ${user.role} · ${user.active ? 'activo' : 'inactivo'}`);
console.log(`ID: ${user.id}`);

if (counts.length === 0) {
  console.log('Datos relacionados: ninguno.');
} else {
  console.log('Datos relacionados:');
  for (const { table, column, total } of counts) {
    const action =
      table === 'Conversation' || table === 'Message'
        ? 'se eliminan en cascada'
        : 'quedan con la referencia en NULL';
    console.log(`  - ${table}.${column}: ${total} (${action})`);
  }
}

if (!confirm) {
  console.log('\nSimulación: no se borró nada. Agrega --confirm para eliminar definitivamente.');
  db.close();
  process.exit(0);
}

const deleteUser = db.prepare('DELETE FROM User WHERE id = ?');
db.exec('BEGIN IMMEDIATE');
try {
  const result = deleteUser.run(user.id);
  db.exec('COMMIT');
  console.log(`\nUsuario eliminado. Filas afectadas: ${result.changes}`);
} catch (error) {
  db.exec('ROLLBACK');
  console.error(`\nNo se pudo eliminar: ${error.message}`);
  db.close();
  process.exit(1);
}

const remaining = db.prepare('SELECT COUNT(*) AS n FROM User').get().n;
console.log(`Usuarios restantes en ${dbArg}: ${remaining}`);
db.close();

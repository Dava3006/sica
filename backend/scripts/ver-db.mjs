/**
 * Visor de la base de datos SQLite de SICA.
 *
 * Uso:
 *   node backend/scripts/ver-db.mjs                 -> abre demo-tunnel.db
 *   node backend/scripts/ver-db.mjs dev.db          -> abre dev.db
 *   node backend/scripts/ver-db.mjs ruta/completa.db
 *
 * Genera un HTML con todas las tablas, columnas y filas, y lo abre
 * en el navegador predeterminado. No modifica la base de datos.
 */
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { exec } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const prismaDir = path.resolve(__dirname, '..', 'prisma');

const arg = process.argv.slice(2).find((item) => !item.startsWith('--')) || 'demo-tunnel.db';
const noOpen = process.argv.includes('--no-open');
const dbPath = path.isAbsolute(arg) ? arg : path.join(prismaDir, arg);

if (!fs.existsSync(dbPath)) {
  console.error(`No existe la base de datos: ${dbPath}`);
  process.exit(1);
}

const db = new DatabaseSync(dbPath, { readOnly: true });

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const tables = db
  .prepare(
    `SELECT name FROM sqlite_master
     WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma%'
     ORDER BY name`,
  )
  .all()
  .map((row) => row.name);

const data = tables.map((name) => {
  const columns = db.prepare(`PRAGMA table_info("${name}")`).all();
  const foreignKeys = db.prepare(`PRAGMA foreign_key_list("${name}")`).all();
  const count = db.prepare(`SELECT COUNT(*) AS total FROM "${name}"`).get().total;
  const rows = db.prepare(`SELECT * FROM "${name}"`).all();
  return { name, columns, foreignKeys, count, rows };
});

db.close();

const totalRows = data.reduce((sum, table) => sum + table.count, 0);
const sizeMb = (fs.statSync(dbPath).size / 1024 / 1024).toFixed(2);
const dbName = path.basename(dbPath);

const formatValue = (value) => {
  if (value === null || value === undefined) return '<span class="null">NULL</span>';
  if (typeof value === 'number') return `<span class="num">${esc(value)}</span>`;
  if (value instanceof Uint8Array) return `<span class="null">BLOB (${value.length} bytes)</span>`;
  const text = String(value);
  if (text === '') return '<span class="null">vacío</span>';
  const short = text.length > 180 ? `${text.slice(0, 180)}…` : text;
  return `<span title="${esc(text)}">${esc(short)}</span>`;
};

const navItems = data
  .map(
    (table) =>
      `<button class="nav-item" data-target="t-${esc(table.name)}">
         <span>${esc(table.name)}</span>
         <span class="badge">${table.count}</span>
       </button>`,
  )
  .join('');

const sections = data
  .map((table) => {
    const head = table.columns
      .map((column) => {
        const pk = column.pk ? '<span class="pk">PK</span>' : '';
        return `<th>${esc(column.name)} ${pk}<small>${esc(column.type || '—')}</small></th>`;
      })
      .join('');

    const body = table.rows.length
      ? table.rows
          .map(
            (row) =>
              `<tr>${table.columns
                .map((column) => `<td>${formatValue(row[column.name])}</td>`)
                .join('')}</tr>`,
          )
          .join('')
      : `<tr><td class="empty" colspan="${table.columns.length}">Sin registros</td></tr>`;

    const fkInfo = table.foreignKeys.length
      ? `<p class="meta">Relaciones: ${table.foreignKeys
          .map((fk) => `${esc(fk.from)} → ${esc(fk.table)}.${esc(fk.to)}`)
          .join(' · ')}</p>`
      : '';

    return `<section id="t-${esc(table.name)}" class="card">
      <div class="card-head">
        <div>
          <h2>${esc(table.name)}</h2>
          ${fkInfo}
        </div>
        <span class="pill">${table.count} registro${table.count === 1 ? '' : 's'}</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr>${head}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>
    </section>`;
  })
  .join('');

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>SICA · Base de datos ${esc(dbName)}</title>
<style>
  :root {
    --navy: #0b1b33;
    --navy2: #16294a;
    --teal: #0d9488;
    --teal-dark: #0f766e;
    --slate: #475569;
    --muted: #64748b;
    --line: #e2e8f0;
    --bg: #f1f5f9;
    --white: #fff;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; background: var(--bg); color: #1e293b;
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  }
  header {
    background: var(--navy); color: #fff; padding: 20px 28px;
    display: flex; flex-wrap: wrap; gap: 14px; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 20;
  }
  header h1 { margin: 0; font-size: 20px; letter-spacing: .3px; }
  header h1 span { color: #5eead4; }
  header .sub { color: #94a3b8; font-size: 12px; margin-top: 3px; }
  .stats { display: flex; gap: 10px; flex-wrap: wrap; }
  .stat {
    background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.12);
    border-radius: 10px; padding: 7px 12px; text-align: center; min-width: 84px;
  }
  .stat b { display: block; font-size: 17px; color: #fff; }
  .stat small { color: #94a3b8; font-size: 10px; text-transform: uppercase; letter-spacing: .8px; }
  .layout { display: grid; grid-template-columns: 240px 1fr; min-height: calc(100vh - 92px); }
  nav {
    background: var(--white); border-right: 1px solid var(--line);
    padding: 16px 12px; position: sticky; top: 92px; align-self: start;
    max-height: calc(100vh - 92px); overflow-y: auto;
  }
  nav h3 { margin: 4px 8px 10px; font-size: 10px; letter-spacing: 1.4px; color: var(--muted); text-transform: uppercase; }
  .nav-item {
    width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px;
    background: none; border: 0; border-radius: 9px; padding: 9px 10px; margin-bottom: 3px;
    font: inherit; font-size: 12.5px; color: var(--slate); cursor: pointer; text-align: left;
  }
  .nav-item:hover { background: #f1f5f9; color: var(--navy); }
  .nav-item.active { background: #ccfbf1; color: var(--teal-dark); font-weight: 700; }
  .badge {
    background: #e2e8f0; color: #475569; border-radius: 999px;
    padding: 1px 7px; font-size: 10.5px; font-weight: 700;
  }
  .nav-item.active .badge { background: var(--teal); color: #fff; }
  main { padding: 22px 26px 60px; min-width: 0; }
  .toolbar {
    display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-bottom: 18px;
  }
  .toolbar input {
    flex: 1; min-width: 220px; padding: 10px 14px; border-radius: 10px;
    border: 1px solid #cbd5e1; font: inherit; font-size: 13px; background: #fff;
  }
  .toolbar input:focus { outline: 2px solid #99f6e4; border-color: var(--teal); }
  .toolbar .hint { font-size: 11.5px; color: var(--muted); }
  .card {
    background: var(--white); border: 1px solid var(--line); border-radius: 14px;
    margin-bottom: 18px; overflow: hidden; scroll-margin-top: 110px;
  }
  .card-head {
    display: flex; justify-content: space-between; gap: 12px; align-items: center;
    padding: 14px 18px; border-bottom: 1px solid var(--line); background: #f8fafc;
  }
  .card-head h2 { margin: 0; font-size: 15px; color: var(--navy); }
  .meta { margin: 4px 0 0; font-size: 10.5px; color: var(--muted); }
  .pill {
    background: #ccfbf1; color: var(--teal-dark); border-radius: 999px;
    padding: 4px 10px; font-size: 11px; font-weight: 700; white-space: nowrap;
  }
  .table-wrap { overflow: auto; max-height: 520px; }
  table { border-collapse: collapse; width: 100%; font-size: 12px; }
  thead th {
    position: sticky; top: 0; background: var(--navy2); color: #fff;
    text-align: left; padding: 9px 12px; font-size: 11px; white-space: nowrap; z-index: 5;
  }
  thead th small { display: block; font-weight: 400; color: #94a3b8; font-size: 9.5px; margin-top: 2px; }
  .pk {
    background: #f59e0b; color: #442a00; border-radius: 4px;
    padding: 0 4px; font-size: 8.5px; font-weight: 800; vertical-align: middle;
  }
  tbody td {
    padding: 8px 12px; border-top: 1px solid #eef2f7; vertical-align: top;
    max-width: 340px; overflow-wrap: anywhere;
  }
  tbody tr:nth-child(even) { background: #f8fafc; }
  tbody tr:hover { background: #f0fdfa; }
  .num { color: #0f766e; font-variant-numeric: tabular-nums; }
  .null { color: #94a3b8; font-style: italic; }
  .empty { text-align: center; color: var(--muted); padding: 22px !important; }
  tr.hidden-row { display: none; }
  footer { padding: 0 26px 30px; font-size: 11px; color: var(--muted); }
  @media (max-width: 820px) {
    .layout { grid-template-columns: 1fr; }
    nav { position: static; max-height: none; border-right: 0; border-bottom: 1px solid var(--line); }
    main { padding: 16px; }
  }
</style>
</head>
<body>
<header>
  <div>
    <h1>SICA · <span>Base de datos</span></h1>
    <div class="sub">${esc(dbName)} · ${esc(dbPath)}</div>
  </div>
  <div class="stats">
    <div class="stat"><b>${data.length}</b><small>Tablas</small></div>
    <div class="stat"><b>${totalRows}</b><small>Registros</small></div>
    <div class="stat"><b>${sizeMb} MB</b><small>Tamaño</small></div>
  </div>
</header>

<div class="layout">
  <nav>
    <h3>Tablas</h3>
    ${navItems}
  </nav>
  <main>
    <div class="toolbar">
      <input id="search" type="search" placeholder="Buscar en todas las tablas (ej. un correo, una mascota, un diagnóstico)…" />
      <span class="hint">Solo lectura · no modifica datos</span>
    </div>
    ${sections}
  </main>
</div>
<footer>Vista generada automáticamente desde ${esc(dbName)}. Para editar datos usa la aplicación o Prisma Studio.</footer>

<script>
  const navItems = [...document.querySelectorAll('.nav-item')];
  const cards = [...document.querySelectorAll('.card')];

  navItems.forEach((item) => {
    item.addEventListener('click', () => {
      navItems.forEach((other) => other.classList.toggle('active', other === item));
      document.getElementById(item.dataset.target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  navItems[0]?.classList.add('active');

  const search = document.getElementById('search');
  search.addEventListener('input', () => {
    const term = search.value.trim().toLowerCase();
    cards.forEach((card) => {
      const rows = [...card.querySelectorAll('tbody tr')];
      let visible = 0;
      rows.forEach((row) => {
        const match = !term || row.textContent.toLowerCase().includes(term);
        row.classList.toggle('hidden-row', !match);
        if (match) visible++;
      });
      card.style.display = term && visible === 0 ? 'none' : '';
    });
  });
</script>
</body>
</html>`;

const outPath = path.join(prismaDir, `vista-${dbName.replace(/\.db$/, '')}.html`);
fs.writeFileSync(outPath, html, 'utf8');

console.log(`Base de datos: ${dbPath}`);
console.log(`Tablas: ${data.length} · Registros: ${totalRows} · Tamaño: ${sizeMb} MB`);
for (const table of data) {
  console.log(`  - ${table.name}: ${table.count}`);
}
console.log(`Vista generada: ${outPath}`);

if (!noOpen) exec(`start "" "${outPath}"`);

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pptxgen from 'pptxgenjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, 'SICA-Presentacion.pptx');
const ICON = path.resolve(__dirname, '../frontend/assets/icon.png');

const NAVY = '0B1B33';
const NAVY2 = '16294A';
const TEAL = '0D9488';
const TEAL_DARK = '0F766E';
const TEAL_LIGHT = 'CCFBF1';
const AMBER = 'F59E0B';
const PURPLE = '7C3AED';
const SLATE = '475569';
const SLATE_LIGHT = '64748B';
const BORDER = 'E2E8F0';
const CARD_LINE = '94A3B8';
const SHADOW = { type: 'outer', color: '334155', blur: 8, offset: 2, angle: 90, opacity: 0.18 };
const LIGHT = 'F8FAFC';
const WHITE = 'FFFFFF';
const RED = 'DC2626';
const GREEN = '059669';

const FONT = 'Segoe UI';

const pptx = new pptxgen();
pptx.defineLayout({ name: 'SICA_WIDE', width: 13.333, height: 7.5 });
pptx.layout = 'SICA_WIDE';
pptx.author = 'Equipo SICA';
pptx.company = 'SICA · Sistema Integrado de Cuidados Animales';
pptx.subject = 'Exposición técnica del proyecto SICA';
pptx.title = 'SICA · Sistema Integrado de Cuidados Animales';
pptx.lang = 'es-PE';
pptx.theme = { headFontFace: FONT, bodyFontFace: FONT, lang: 'es-PE' };

const TOTAL = 12;

function footer(slide, n) {
  slide.addText('SICA · Sistema Integrado de Cuidados Animales', {
    x: 0.55, y: 7.12, w: 8, h: 0.25, fontSize: 9, color: '94A3B8', fontFace: FONT,
  });
  slide.addText(`${n} / ${TOTAL}`, {
    x: 11.4, y: 7.12, w: 1.4, h: 0.25, fontSize: 9, color: '94A3B8', align: 'right', fontFace: FONT,
  });
}

function header(slide, kicker, title, n) {
  slide.background = { color: WHITE };
  slide.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: 13.333, h: 0.09, fill: { color: TEAL }, line: { color: TEAL },
  });
  slide.addText(kicker.toUpperCase(), {
    x: 0.55, y: 0.3, w: 12.2, h: 0.25, fontSize: 10, bold: true,
    color: TEAL_DARK, charSpacing: 1.6, fontFace: FONT,
  });
  slide.addText(title, {
    x: 0.55, y: 0.58, w: 12.2, h: 0.62, fontSize: 27, bold: true, color: NAVY, fontFace: FONT,
  });
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.55, y: 1.24, w: 1.1, h: 0.05, fill: { color: TEAL }, line: { color: TEAL },
  });
  footer(slide, n);
}

function card(slide, { x, y, w, h, fill = WHITE, line = CARD_LINE, lineWidth = 1.5, title, titleColor = NAVY, body, bodyColor = SLATE, icon }) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h, fill: { color: fill }, line: { color: line, width: lineWidth }, rectRadius: 0.1, shadow: SHADOW,
  });
  let textY = y + 0.18;
  if (icon) {
    slide.addText(icon, {
      x: x + 0.18, y: textY, w: 0.45, h: 0.35, fontSize: 16, fontFace: FONT,
    });
    textY += 0.34;
  }
  if (title) {
    slide.addText(title, {
      x: x + 0.18, y: textY, w: w - 0.36, h: 0.32, fontSize: 13.5, bold: true, color: titleColor, fontFace: FONT,
    });
    textY += 0.36;
  }
  if (body) {
    const items = Array.isArray(body) ? body : [body];
    slide.addText(
      items.map((text) => ({ text, options: { bullet: { code: '2022' }, breakLine: true } })),
      {
        x: x + 0.18, y: textY, w: w - 0.36, h: y + h - textY - 0.12,
        fontSize: 10.5, color: bodyColor, fontFace: FONT, lineSpacingMultiple: 1.05, valign: 'top',
      },
    );
  }
}

function table(slide, { x, y, w, colW, rows, headerFill = NAVY, fontSize = 10, rowH = 0.32 }) {
  const data = rows.map((row, index) =>
    row.map((cell) => {
      const value = typeof cell === 'string' ? { text: cell } : cell;
      return {
        ...value,
        options: {
          fontFace: FONT,
          fontSize,
          color: index === 0 ? WHITE : '334155',
          bold: index === 0 ? true : Boolean(value.options?.bold),
          fill: { color: index === 0 ? headerFill : index % 2 === 0 ? 'F8FAFC' : WHITE },
          valign: 'middle',
          ...value.options,
        },
      };
    }),
  );
  slide.addTable(data, {
    x, y, w, colW, rowH,
    border: { type: 'solid', color: 'CBD5E1', pt: 0.9 },
    margin: 0.04,
    autoPage: false,
  });
}

/* ------------------------------------------------------------------ */
/* 1. Portada                                                          */
/* ------------------------------------------------------------------ */
{
  const s = pptx.addSlide();
  s.background = { color: NAVY };
  s.addShape(pptx.ShapeType.ellipse, {
    x: 9.7, y: -1.6, w: 5.6, h: 5.6, fill: { color: '0F3B3A' }, line: { color: '0F3B3A' },
  });
  s.addShape(pptx.ShapeType.ellipse, {
    x: 10.8, y: 4.9, w: 3.6, h: 3.6, fill: { color: '152B4D' }, line: { color: '152B4D' },
  });
  s.addShape(pptx.ShapeType.rect, {
    x: 0, y: 0, w: 0.18, h: 7.5, fill: { color: TEAL }, line: { color: TEAL },
  });
  if (fs.existsSync(ICON)) {
    s.addShape(pptx.ShapeType.roundRect, {
      x: 0.8, y: 0.75, w: 1.15, h: 1.15, fill: { color: WHITE }, line: { color: WHITE }, rectRadius: 0.14,
    });
    s.addImage({ path: ICON, x: 0.86, y: 0.81, w: 1.03, h: 1.03 });
  }
  s.addText('SISTEMA INTEGRADO DE CUIDADOS ANIMALES', {
    x: 0.82, y: 2.15, w: 8.5, h: 0.3, fontSize: 11, bold: true, color: '5EEAD4', charSpacing: 2.2, fontFace: FONT,
  });
  s.addText('SICA', {
    x: 0.75, y: 2.45, w: 7, h: 1.35, fontSize: 66, bold: true, color: WHITE, fontFace: FONT, charSpacing: 1,
  });
  s.addText('Gestión veterinaria, adopciones y cuidado animal\nen web y aplicación Android', {
    x: 0.82, y: 3.85, w: 8.4, h: 0.9, fontSize: 20, color: 'CBD5E1', fontFace: FONT, lineSpacingMultiple: 1.1,
  });
  s.addShape(pptx.ShapeType.rect, {
    x: 0.82, y: 4.95, w: 2.1, h: 0.04, fill: { color: TEAL }, line: { color: TEAL },
  });
  s.addText(
    [
      { text: 'Proyecto full-stack', options: { bold: true, color: WHITE } },
      { text: '  ·  React · Node.js · Prisma · SQLite/PostgreSQL · Capacitor', options: { color: '94A3B8' } },
    ],
    { x: 0.82, y: 5.2, w: 9.5, h: 0.35, fontSize: 13, fontFace: FONT },
  );
  s.addText('Exposición técnica · 2026', {
    x: 0.82, y: 6.35, w: 6, h: 0.3, fontSize: 11, color: '64748B', fontFace: FONT,
  });
  s.addNotes(
    `Buenos días. Hoy presento SICA, el Sistema Integrado de Cuidados Animales: una plataforma full-stack para gestionar una clínica veterinaria y su programa de adopciones.\n\n` +
    `El objetivo de la exposición es explicar tres cosas: (1) qué construimos y para qué, (2) con qué tecnologías y cómo está diseñada la base de datos y la API, y (3) cómo la misma aplicación funciona en la web y en un celular Android mediante un APK.\n\n` +
    `La demo está publicada en vivo con HTTPS y hay dos formas de usarla: desde el navegador y desde la app Android que se descarga desde la misma web. Al final mostraré el flujo completo: crear una cuenta, iniciar sesión, gestionar mascotas y citas.\n\n` +
    `Aclaración importante: la versión que estamos viendo usa una base de datos demo separada de la base local de desarrollo, para no exponer datos reales.`,
  );
}

/* ------------------------------------------------------------------ */
/* 2. Qué es SICA                                                      */
/* ------------------------------------------------------------------ */
{
  const s = pptx.addSlide();
  header(s, 'Visión general', '¿Qué es SICA y qué problema resuelve?', 2);
  card(s, {
    x: 0.55, y: 1.5, w: 5.9, h: 2.55, fill: 'FEF2F2', line: 'F87171', lineWidth: 1.5, title: 'El problema', titleColor: '991B1B',
    body: [
      'Historiales en papel o archivos dispersos.',
      'Citas que se cruzan y pacientes sin seguimiento.',
      'Adopciones sin trazabilidad de solicitudes.',
      'Inventario sin control de stock ni vencimientos.',
    ],
  });
  card(s, {
    x: 6.85, y: 1.5, w: 5.95, h: 2.55, fill: 'F0FDFA', line: '2DD4BF', lineWidth: 1.5, title: 'La solución SICA', titleColor: TEAL_DARK,
    body: [
      'Una sola plataforma con permisos por rol.',
      'Agenda, historial clínico y vacunas centralizados.',
      'Adopciones con solicitudes y estados.',
      'Inventario, mensajería y consejos de cuidado.',
    ],
  });
  s.addText('Módulos del sistema', {
    x: 0.55, y: 4.35, w: 6, h: 0.3, fontSize: 13, bold: true, color: NAVY, fontFace: FONT,
  });
  const modules = [
    ['Dashboard', 'Panel distinto para cada rol'],
    ['Mascotas y tutores', 'Fichas, contacto y vínculos'],
    ['Citas y calendario', 'Agenda por veterinario y estado'],
    ['Historial clínico', 'Consultas, tratamientos y vacunas'],
    ['Adopciones', 'Publicaciones y solicitudes'],
    ['Mensajería', 'Chat, audios y emergencias'],
    ['Inventario', 'Stock mínimo y movimientos'],
    ['Usuarios y roles', 'Alta, edición y permisos'],
  ];
  modules.forEach(([title, text], index) => {
    const col = index % 4;
    const row = Math.floor(index / 4);
    const x = 0.55 + col * 3.12;
    const y = 4.75 + row * 1.02;
    s.addShape(pptx.ShapeType.roundRect, {
      x, y, w: 2.92, h: 0.86, fill: { color: LIGHT }, line: { color: CARD_LINE, width: 1.25 }, shadow: SHADOW, rectRadius: 0.08,
    });
    s.addText(title, {
      x: x + 0.14, y: y + 0.11, w: 2.64, h: 0.26, fontSize: 11, bold: true, color: NAVY, fontFace: FONT,
    });
    s.addText(text, {
      x: x + 0.14, y: y + 0.38, w: 2.64, h: 0.38, fontSize: 8.5, color: SLATE_LIGHT, fontFace: FONT,
    });
  });
  s.addNotes(
    `SICA nace de un problema concreto: una clínica veterinaria maneja información que suele estar repartida entre papel, hojas de cálculo y mensajes. Eso provoca citas cruzadas, historiales incompletos y adopciones que no se pueden seguir.\n\n` +
    `La solución es una plataforma única con ocho módulos. El dashboard cambia según el rol: un tutor ve sus mascotas y sus citas; un veterinario ve su agenda y sus pacientes; recepción y administración ven la operación global.\n\n` +
    `Mascotas y tutores están vinculados: cada mascota pertenece a un tutor y cada tutor tiene su ficha. Citas y calendario organizan la agenda. El historial clínico guarda consultas, diagnósticos, tratamientos y vacunas. Adopciones publica mascotas y gestiona solicitudes. Mensajería conecta tutor y veterinario, incluye audios y un canal de emergencias. Inventario controla medicamentos e insumos. Y usuarios y roles define quién puede hacer qué.\n\n` +
    `La idea central es que la información se capture una sola vez y se reutilice en todos los módulos, respetando el rol de cada persona.`,
  );
}

/* ------------------------------------------------------------------ */
/* 3. Arquitectura                                                     */
/* ------------------------------------------------------------------ */
{
  const s = pptx.addSlide();
  header(s, 'Arquitectura', 'Cómo se conectan la web, la app, el servidor y la base de datos', 3);

  const box = (x, y, w, h, title, subtitle, fill, line, color = NAVY) => {
    s.addShape(pptx.ShapeType.roundRect, {
      x, y, w, h, fill: { color: fill }, line: { color: line, width: 1.25 }, rectRadius: 0.1,
    });
    s.addText(title, {
      x: x + 0.12, y: y + 0.16, w: w - 0.24, h: 0.32, fontSize: 12.5, bold: true, color, align: 'center', fontFace: FONT,
    });
    s.addText(subtitle, {
      x: x + 0.12, y: y + 0.5, w: w - 0.24, h: h - 0.58, fontSize: 9.5, color: SLATE, align: 'center', fontFace: FONT,
    });
  };

  box(0.55, 1.75, 3.0, 1.35, 'Cliente web', 'React 18 + Vite\nSPA responsive', WHITE, 'CBD5E1');
  box(0.55, 3.35, 3.0, 1.35, 'App Android', 'Capacitor 8\nWebView + APK', WHITE, 'CBD5E1');
  box(5.05, 2.45, 3.15, 1.7, 'API REST', 'Node.js + Express\nJWT · Zod · bcrypt', 'F0FDFA', '5EEAD4', TEAL_DARK);
  box(9.45, 2.45, 3.3, 1.7, 'Base de datos', 'SQLite (local)\nPostgreSQL (producción)', 'FFF7ED', 'FED7AA', '9A3412');

  s.addShape(pptx.ShapeType.rightArrow, {
    x: 3.62, y: 2.18, w: 1.25, h: 0.28, fill: { color: TEAL }, line: { color: TEAL },
  });
  s.addShape(pptx.ShapeType.rightArrow, {
    x: 3.62, y: 3.82, w: 1.25, h: 0.28, fill: { color: TEAL }, line: { color: TEAL },
  });
  s.addShape(pptx.ShapeType.rightArrow, {
    x: 8.27, y: 3.14, w: 1.05, h: 0.32, fill: { color: AMBER }, line: { color: AMBER },
  });
  s.addText('HTTPS · JSON', {
    x: 3.35, y: 2.55, w: 1.8, h: 0.25, fontSize: 8.5, bold: true, color: TEAL_DARK, align: 'center', fontFace: FONT,
  });
  s.addText('Prisma ORM', {
    x: 8.15, y: 3.5, w: 1.3, h: 0.25, fontSize: 8.5, bold: true, color: '9A3412', align: 'center', fontFace: FONT,
  });

  s.addText('La misma API atiende a los dos clientes', {
    x: 5.05, y: 4.35, w: 3.15, h: 0.3, fontSize: 10, bold: true, color: NAVY, align: 'center', fontFace: FONT,
  });

  const chips = ['JWT 12 h', 'bcrypt', 'Zod', 'Roles', 'scope.js', 'CORS'];
  chips.forEach((chip, index) => {
    const x = 0.55 + index * 2.08;
    s.addShape(pptx.ShapeType.roundRect, {
      x, y: 5.35, w: 1.9, h: 0.42, fill: { color: NAVY }, line: { color: NAVY }, rectRadius: 0.2,
    });
    s.addText(chip, {
      x, y: 5.42, w: 1.9, h: 0.28, fontSize: 9.5, bold: true, color: WHITE, align: 'center', fontFace: FONT,
    });
  });

  s.addShape(pptx.ShapeType.roundRect, {
    x: 0.55, y: 6.0, w: 12.25, h: 0.82, fill: { color: LIGHT }, line: { color: CARD_LINE, width: 1.25 }, shadow: SHADOW, rectRadius: 0.08,
  });
  s.addText(
    'En producción, Express sirve el frontend compilado (frontend/dist) y la API en el mismo dominio: un solo link HTTPS.',
    { x: 0.8, y: 6.18, w: 11.8, h: 0.45, fontSize: 11, color: NAVY, fontFace: FONT, valign: 'middle' },
  );
  s.addNotes(
    `La arquitectura es de tres capas. Los clientes son dos: la aplicación web en React y la app Android empaquetada con Capacitor. Ambos consumen exactamente la misma API REST por HTTPS y en formato JSON.\n\n` +
    `La API está hecha con Node.js y Express. Recibe la petición, valida los datos con Zod, verifica el token JWT, aplica las reglas de rol y usa Prisma para hablar con la base de datos. Prisma es el ORM: traduce objetos de JavaScript a consultas SQL y viceversa.\n\n` +
    `La base de datos es SQLite en desarrollo, porque no requiere instalar un servidor, y PostgreSQL en producción, porque Render no conserva archivos entre despliegues y necesitamos persistencia real. El esquema es el mismo; solo cambia el motor.\n\n` +
    `Un detalle importante: en producción, Express sirve el frontend compilado y la API en el mismo dominio. Eso simplifica el despliegue, evita problemas de CORS y permite un único link HTTPS para todo.\n\n` +
    `Las capas de seguridad son transversales: JWT para la sesión, bcrypt para las contraseñas, Zod para validar, y un módulo de alcance por rol que filtra las consultas.`,
  );
}

/* ------------------------------------------------------------------ */
/* 4. Stack                                                            */
/* ------------------------------------------------------------------ */
{
  const s = pptx.addSlide();
  header(s, 'Tecnologías', 'Stack utilizado y por qué', 4);
  table(s, {
    x: 0.55, y: 1.5, w: 12.25,
    colW: [2.0, 3.2, 1.45, 5.6],
    fontSize: 9.6,
    rowH: 0.365,
    rows: [
      ['Capa', 'Tecnología', 'Versión', 'Para qué se usó'],
      ['Frontend', 'React + Vite', '18 / 5', 'Interfaz por componentes y compilación rápida'],
      ['Frontend', 'React Router', '6', 'Navegación entre módulos sin recargar'],
      ['Frontend', 'Tailwind CSS', '3', 'Diseño responsive y consistente'],
      ['Frontend', 'Axios', '1', 'Cliente HTTP con token automático'],
      ['Frontend', 'Recharts · lucide-react', '2 / 0.4', 'Gráficas del dashboard e iconos'],
      ['Backend', 'Node.js + Express', '20+ / 4', 'Servidor y rutas REST'],
      ['Backend', 'Prisma ORM', '5', 'Modelo de datos y consultas'],
      ['Backend', 'Zod · JWT · bcryptjs', '3 / 9 / 2', 'Validación, sesión y cifrado de contraseñas'],
      ['Base de datos', 'SQLite / PostgreSQL', '—', 'Desarrollo local / producción'],
      ['Móvil', 'Capacitor + Android SDK', '8 / 36', 'APK Android reutilizando el frontend'],
      ['Despliegue', 'Render · cloudflared · Git', '—', 'HTTPS, túnel de demo y control de versiones'],
    ],
  });
  s.addNotes(
    `Este es el stack completo. En el frontend usamos React 18 con Vite: React permite construir la interfaz por componentes y Vite compila y recarga muy rápido en desarrollo. React Router maneja las rutas como /mascotas o /citas sin recargar la página. Tailwind CSS nos da utilidades para un diseño responsive, que se adapta a celular y escritorio. Axios centraliza las llamadas a la API y agrega el token JWT automáticamente. Recharts se usa para las gráficas del dashboard y lucide-react para los iconos.\n\n` +
    `En el backend usamos Node.js con Express 4. Express define las rutas REST y los middlewares. Prisma 5 es el ORM y el generador del cliente tipado. Zod valida los datos de entrada. jsonwebtoken genera y verifica el token de sesión. bcryptjs cifra las contraseñas con un hash y un salt.\n\n` +
    `La base de datos es SQLite en desarrollo y PostgreSQL en producción. Elegimos SQLite porque no requiere instalar nada y es ideal para el entorno local; PostgreSQL porque es robusto, gratuito en Render y persiste los datos.\n\n` +
    `Para la app móvil usamos Capacitor 8, que envuelve el mismo build de React en una WebView nativa de Android. Se compiló con Android SDK 36, Gradle 8.14 y JDK 21.\n\n` +
    `Para publicar usamos Render, que da HTTPS automático, y cloudflared para el link temporal de la demo. Git se usa para versionar el código.`,
  );
}

/* ------------------------------------------------------------------ */
/* 5. Base de datos                                                    */
/* ------------------------------------------------------------------ */
{
  const s = pptx.addSlide();
  header(s, 'Datos', 'Modelo de base de datos: 12 tablas y sus relaciones', 5);
  table(s, {
    x: 0.55, y: 1.45, w: 8.15,
    colW: [2.0, 3.3, 2.85],
    fontSize: 8.8,
    rowH: 0.355,
    rows: [
      ['Tabla', 'Qué guarda', 'Relaciones clave'],
      ['User', 'Cuenta, rol, hash de contraseña, estado', '1→N citas, historial, mensajes; 1→1 Owner'],
      ['Owner', 'Ficha del tutor: nombre, teléfono, dirección', 'userId único; 1→N mascotas'],
      ['Pet', 'Mascota: especie, raza, sexo, peso, estado', 'ownerId; 1→N citas, historial, vacunas'],
      ['Appointment', 'Cita: fecha, tipo, motivo, estado', 'petId; veterinarianId'],
      ['ClinicalRecord', 'Consulta: diagnóstico, tratamiento, peso', 'petId; veterinarianId'],
      ['Vaccination', 'Vacuna, lote, fecha y próxima dosis', 'petId; veterinarianId'],
      ['Adoption', 'Publicación de adopción y estado', 'petId único; 1→N solicitudes'],
      ['AdoptionRequest', 'Solicitud: datos, mensaje, estado', 'adoptionId; applicantUserId'],
      ['Conversation', 'Chat tutor ↔ veterinario; emergencia', 'tutorId + vetId + emergency único'],
      ['Message', 'Texto, audio, llamada, emergencia, leído', 'conversationId; senderId'],
      ['InventoryItem', 'Medicamento/insumo, stock, mínimo, precio', '1→N movimientos'],
      ['StockMovement', 'Entrada, salida o ajuste de stock', 'itemId; userId'],
    ],
  });

  card(s, {
    x: 8.95, y: 1.45, w: 3.85, h: 1.55, title: 'Claves y relaciones', icon: '🔑',
    body: [
      'PK: id String cuid generado por Prisma.',
      'FK con onDelete Cascade o SetNull según el caso.',
      'Restricciones unique en email, petId de adopción y conversación.',
    ],
  });
  card(s, {
    x: 8.95, y: 3.15, w: 3.85, h: 1.45, title: 'Desarrollo vs. producción', icon: '🗄️',
    body: [
      'Local: SQLite en backend/prisma/dev.db.',
      'Producción: PostgreSQL en Render.',
      'Mismo esquema, distinto provider.',
    ],
  });
  card(s, {
    x: 8.95, y: 4.75, w: 3.85, h: 1.55, title: 'Preparación de datos', icon: '🌱',
    body: [
      'prisma db push crea las tablas.',
      'seed.js carga datos demo realistas.',
      'seed-if-empty.js crea el admin solo si la base está vacía.',
    ],
  });
  s.addNotes(
    `La base de datos tiene 12 tablas. La tabla User es la cuenta de acceso: nombre, email único, hash de contraseña, rol, teléfono y estado activo. Un usuario puede tener un Owner, que es la ficha del tutor con dirección y notas. Un Owner tiene muchas mascotas y una mascota pertenece a un Owner.\n\n` +
    `Pet guarda especie, raza, sexo, fecha de nacimiento, peso, microchip, foto y estado: activo, en adopción, adoptado o fallecido. De una mascota cuelgan las citas, el historial clínico, las vacunas y las conversaciones.\n\n` +
    `Appointment guarda la cita con fecha, tipo, motivo y estado: pendiente, confirmada, atendida o cancelada. Tiene relación con la mascota y con el veterinario asignado. ClinicalRecord guarda la consulta con diagnóstico y tratamiento. Vaccination guarda la vacuna, el lote y la próxima dosis.\n\n` +
    `Adoption es una publicación asociada a una mascota; solo puede haber una por mascota, por eso petId es unique. AdoptionRequest guarda cada solicitud con los datos del solicitante y su estado. Conversation une un tutor con un veterinario y tiene una bandera de emergencia; la combinación tutor + veterinario + emergencia es única para no duplicar chats. Message guarda texto, audio, llamadas, si es emergencia y la fecha de lectura.\n\n` +
    `InventoryItem guarda medicamentos e insumos con stock, mínimo, precio y vencimiento. StockMovement registra cada entrada, salida o ajuste y quién lo hizo.\n\n` +
    `Todas las claves primarias son cuid generados por Prisma. Las claves foráneas usan Cascade cuando el hijo no tiene sentido sin el padre y SetNull cuando queremos conservar el historial. Por ejemplo, si se elimina una mascota se eliminan sus citas, pero si se elimina un veterinario, la cita queda con veterinarianId nulo.\n\n` +
    `En local usamos SQLite, un archivo. En producción usamos PostgreSQL. El esquema es el mismo: un script lee schema.prisma y genera schema.deploy.prisma cambiando el provider. Así no duplicamos el modelo a mano.`,
  );
}

/* ------------------------------------------------------------------ */
/* 6. API y seguridad                                                  */
/* ------------------------------------------------------------------ */
{
  const s = pptx.addSlide();
  header(s, 'API REST', 'Endpoints, autenticación y permisos', 6);
  table(s, {
    x: 0.55, y: 1.5, w: 6.5,
    colW: [2.15, 1.25, 3.1],
    fontSize: 8.8,
    rowH: 0.36,
    rows: [
      ['Recurso', 'Base', 'Operaciones principales'],
      ['Autenticación', '/api/auth', 'login, register, me'],
      ['Usuarios', '/api/users', 'CRUD (admin), staff'],
      ['Tutores', '/api/owners', 'CRUD, me, búsqueda'],
      ['Mascotas', '/api/pets', 'CRUD y filtros por rol'],
      ['Citas', '/api/appointments', 'CRUD, filtros, estados'],
      ['Historial', '/api/clinical-records', 'CRUD por mascota'],
      ['Vacunas', '/api/vaccinations', 'CRUD por mascota'],
      ['Adopciones', '/api/adoptions', 'Publicar, solicitar, aprobar'],
      ['Mensajería', '/api/messages', 'Chat, audios, llamadas'],
      ['Inventario', '/api/inventory', 'Stock y movimientos'],
      ['Dashboard', '/api/dashboard', 'Métricas por rol'],
    ],
  });

  s.addText('Flujo de autenticación', {
    x: 7.35, y: 1.5, w: 5.4, h: 0.3, fontSize: 13, bold: true, color: NAVY, fontFace: FONT,
  });
  const steps = [
    'El usuario envía email y contraseña a /auth/login.',
    'bcrypt compara la contraseña con el hash guardado.',
    'Se firma un JWT con id y rol, válido 12 horas.',
    'El frontend guarda el token y lo envía como Bearer.',
    'requireAuth valida el token y carga el usuario activo.',
    'requireRole y scope.js limitan el acceso por rol.',
  ];
  steps.forEach((text, index) => {
    const y = 1.88 + index * 0.52;
    s.addShape(pptx.ShapeType.ellipse, {
      x: 7.35, y, w: 0.34, h: 0.34, fill: { color: TEAL }, line: { color: TEAL },
    });
    s.addText(String(index + 1), {
      x: 7.35, y: y + 0.045, w: 0.34, h: 0.25, fontSize: 10, bold: true, color: WHITE, align: 'center', fontFace: FONT,
    });
    s.addText(text, {
      x: 7.8, y: y - 0.02, w: 4.95, h: 0.42, fontSize: 9.8, color: SLATE, fontFace: FONT, valign: 'middle',
    });
  });

  s.addShape(pptx.ShapeType.roundRect, {
    x: 7.35, y: 5.2, w: 5.45, h: 1.55, fill: { color: 'F0FDFA' }, line: { color: '99F6E4' }, rectRadius: 0.08,
  });
  s.addText('Matriz de roles', {
    x: 7.55, y: 5.32, w: 5, h: 0.28, fontSize: 11, bold: true, color: TEAL_DARK, fontFace: FONT,
  });
  s.addText(
    [
      { text: 'ADMIN', options: { bold: true, color: NAVY } },
      { text: ' todo el sistema y usuarios  ·  ', options: { color: SLATE } },
      { text: 'VETERINARIO', options: { bold: true, color: TEAL_DARK } },
      { text: ' sus citas, pacientes e historial  ·  ', options: { color: SLATE } },
      { text: 'RECEPCIÓN', options: { bold: true, color: 'B45309' } },
      { text: ' agenda y gestión  ·  ', options: { color: SLATE } },
      { text: 'TUTOR', options: { bold: true, color: PURPLE } },
      { text: ' solo sus mascotas, citas y solicitudes.', options: { color: SLATE } },
    ],
    { x: 7.55, y: 5.62, w: 5.05, h: 1.0, fontSize: 9.5, fontFace: FONT, lineSpacingMultiple: 1.2 },
  );
  s.addNotes(
    `La API es REST y está dividida por recursos. Cada recurso tiene su router en backend/src/routes. Las rutas de autenticación son las únicas públicas junto con /api/health. Todas las demás requieren el header Authorization: Bearer <token>.\n\n` +
    `El flujo de login es: el usuario manda email y contraseña; el backend busca el usuario por email; si está activo, compara la contraseña con bcrypt; si coincide, firma un JWT con el id y el rol, con expiración de 12 horas. El frontend guarda el token en localStorage y un interceptor de Axios lo agrega a cada petición. El middleware requireAuth verifica la firma, busca al usuario y comprueba que siga activo. Luego requireRole restringe por rol y scope.js aplica filtros a las consultas: un tutor solo ve sus mascotas y citas; un veterinario solo sus citas y consultas asignadas.\n\n` +
    `Las validaciones se hacen con Zod. Si falla, el manejador de errores responde 400 con el detalle por campo. También hay códigos 401 para no autenticado, 403 para sin permiso, 404 para no encontrado y 409 para duplicados. Las contraseñas nunca se devuelven: la función publicUser elimina passwordHash antes de responder.\n\n` +
    `La matriz de roles es la regla de negocio principal. No confiamos solo en ocultar botones: el backend vuelve a validar cada permiso.`,
  );
}

/* ------------------------------------------------------------------ */
/* 7. Registro con 3 roles                                             */
/* ------------------------------------------------------------------ */
{
  const s = pptx.addSlide();
  header(s, 'Cambio implementado', 'Registro de cuentas con 3 roles (admin intacto)', 7);

  s.addShape(pptx.ShapeType.roundRect, {
    x: 0.55, y: 1.5, w: 5.35, h: 3.35, fill: { color: LIGHT }, line: { color: CARD_LINE, width: 1.25 }, shadow: SHADOW, rectRadius: 0.08,
  });
  s.addText('Interfaz', {
    x: 0.75, y: 1.65, w: 4.9, h: 0.3, fontSize: 13, bold: true, color: NAVY, fontFace: FONT,
  });
  s.addText('Pestañas «Iniciar sesión» y «Crear cuenta».', {
    x: 0.75, y: 2.0, w: 4.9, h: 0.3, fontSize: 10.5, color: SLATE, fontFace: FONT,
  });
  const roles = [
    ['Tutor', 'Crea su ficha de Owner', PURPLE],
    ['Veterinario', 'Acceso clínico', TEAL],
    ['Recepción', 'Agenda y gestión', AMBER],
  ];
  roles.forEach(([name, desc, color], index) => {
    const x = 0.75 + index * 1.7;
    s.addShape(pptx.ShapeType.roundRect, {
      x, y: 2.5, w: 1.55, h: 1.05, fill: { color: WHITE }, line: { color: CARD_LINE, width: 1.25 }, shadow: SHADOW, rectRadius: 0.08,
    });
    s.addShape(pptx.ShapeType.rect, {
      x, y: 2.5, w: 1.55, h: 0.08, fill: { color }, line: { color },
    });
    s.addText(name, {
      x: x + 0.08, y: 2.68, w: 1.39, h: 0.3, fontSize: 10.5, bold: true, color: NAVY, align: 'center', fontFace: FONT,
    });
    s.addText(desc, {
      x: x + 0.08, y: 3.02, w: 1.39, h: 0.4, fontSize: 8.5, color: SLATE_LIGHT, align: 'center', fontFace: FONT,
    });
  });
  s.addShape(pptx.ShapeType.roundRect, {
    x: 0.75, y: 3.8, w: 4.95, h: 0.72, fill: { color: 'FEF2F2' }, line: { color: 'FECACA' }, rectRadius: 0.08,
  });
  s.addText('ADMIN no aparece en el registro', {
    x: 0.9, y: 3.9, w: 4.65, h: 0.25, fontSize: 10.5, bold: true, color: '991B1B', fontFace: FONT,
  });
  s.addText('Sigue existiendo y se asigna desde Usuarios y roles.', {
    x: 0.9, y: 4.17, w: 4.65, h: 0.25, fontSize: 8.8, color: 'B91C1C', fontFace: FONT,
  });

  s.addText('Backend: POST /api/auth/register', {
    x: 6.25, y: 1.5, w: 6.5, h: 0.3, fontSize: 13, bold: true, color: NAVY, fontFace: FONT,
  });
  const flow = [
    ['1', 'Zod valida nombre, email, contraseña y rol.'],
    ['2', 'El rol debe ser TUTOR, VETERINARIO o RECEPCION.'],
    ['3', 'Se rechaza el email duplicado con 409.'],
    ['4', 'bcrypt cifra la contraseña (10 rondas).'],
    ['5', 'Prisma crea el User; si es TUTOR, crea su Owner.'],
    ['6', 'Devuelve token JWT y usuario: sesión automática.'],
  ];
  flow.forEach(([num, text], index) => {
    const y = 1.95 + index * 0.52;
    s.addShape(pptx.ShapeType.ellipse, {
      x: 6.25, y, w: 0.34, h: 0.34, fill: { color: NAVY }, line: { color: NAVY },
    });
    s.addText(num, {
      x: 6.25, y: y + 0.045, w: 0.34, h: 0.25, fontSize: 9.5, bold: true, color: WHITE, align: 'center', fontFace: FONT,
    });
    s.addText(text, {
      x: 6.72, y: y - 0.02, w: 6.0, h: 0.42, fontSize: 9.8, color: SLATE, fontFace: FONT, valign: 'middle',
    });
  });

  s.addShape(pptx.ShapeType.roundRect, {
    x: 6.25, y: 5.2, w: 6.5, h: 1.55, fill: { color: 'F0FDF4' }, line: { color: 'BBF7D0' }, rectRadius: 0.08,
  });
  s.addText('Pruebas realizadas', {
    x: 6.45, y: 5.3, w: 6.1, h: 0.28, fontSize: 11, bold: true, color: GREEN, fontFace: FONT,
  });
  s.addText(
    [
      { text: 'TUTOR: 201, token y Owner creado  ·  ', options: { color: SLATE } },
      { text: 'VETERINARIO: 201  ·  ', options: { color: SLATE } },
      { text: 'ADMIN: 400  ·  ', options: { color: RED, bold: true } },
      { text: 'duplicado: 409  ·  login posterior: OK', options: { color: SLATE } },
    ],
    { x: 6.45, y: 5.65, w: 6.1, h: 0.9, fontSize: 9.6, fontFace: FONT, lineSpacingMultiple: 1.2 },
  );
  s.addNotes(
    `Este es el cambio que pediste. En la pantalla de inicio de sesión agregamos dos pestañas: Iniciar sesión y Crear cuenta. Al crear cuenta solo se pueden elegir tres perfiles: Tutor, Veterinario y Recepción. El Administrador no aparece, pero no se borró: sigue en el sistema y se asigna desde el módulo Usuarios y roles por un administrador existente.\n\n` +
    `La interfaz envía los datos a POST /api/auth/register. El backend valida con Zod: nombre de al menos 2 caracteres, email válido, contraseña de al menos 6, teléfono opcional y rol. El rol se valida contra una lista blanca de tres valores. Si alguien intenta enviar ADMIN, Zod responde 400. Si el correo ya existe, respondemos 409. Si todo está bien, bcrypt cifra la contraseña con 10 rondas, Prisma crea el usuario y, si es tutor, crea también su ficha de Owner con nombre, teléfono, email y dirección. Finalmente se firma un JWT y se devuelve junto con el usuario, así que la cuenta queda con sesión iniciada.\n\n` +
    `Probamos los cuatro casos: tutor con Owner creado, veterinario sin Owner, admin rechazado y correo duplicado rechazado. También verificamos que después se puede iniciar sesión normalmente.\n\n` +
    `Una consideración de seguridad: el registro de veterinarios y recepción es público por diseño. Si la clínica quisiera, un administrador puede desactivar esas cuentas desde Usuarios.`,
  );
}

/* ------------------------------------------------------------------ */
/* 8. Flujos clave                                                     */
/* ------------------------------------------------------------------ */
{
  const s = pptx.addSlide();
  header(s, 'Funcionalidades', 'Flujos principales del sistema', 8);

  const flows = [
    {
      x: 0.55, y: 1.5, title: 'Citas', color: TEAL,
      items: [
        'El tutor solicita: queda PENDIENTE.',
        'Recepción o veterinario confirma.',
        'Se atiende y pasa a ATENDIDA.',
        'El tutor puede cancelar las suyas.',
      ],
    },
    {
      x: 6.85, y: 1.5, title: 'Historial clínico', color: PURPLE,
      items: [
        'Consulta con diagnóstico y tratamiento.',
        'Peso y notas por visita.',
        'Vacunas con lote y próxima dosis.',
        'El tutor solo lee el de sus mascotas.',
      ],
    },
    {
      x: 0.55, y: 3.55, title: 'Adopciones', color: AMBER,
      items: [
        'Se publica una mascota disponible.',
        'El tutor envía una solicitud.',
        'Se aprueba o rechaza.',
        'Al aprobar, la mascota pasa a ADOPTADO.',
      ],
    },
    {
      x: 6.85, y: 3.55, title: 'Mensajería', color: RED,
      items: [
        'Chat directo tutor ↔ veterinario.',
        'Texto, emojis y audios grabados.',
        'Canal de emergencias separado.',
        'Llamadas coordinadas con estados.',
      ],
    },
  ];

  flows.forEach((flow) => {
    s.addShape(pptx.ShapeType.roundRect, {
      x: flow.x, y: flow.y, w: 5.95, h: 1.8, fill: { color: WHITE }, line: { color: CARD_LINE, width: 1.25 }, shadow: SHADOW, rectRadius: 0.08,
    });
    s.addShape(pptx.ShapeType.rect, {
      x: flow.x, y: flow.y, w: 0.09, h: 1.8, fill: { color: flow.color }, line: { color: flow.color },
    });
    s.addText(flow.title, {
      x: flow.x + 0.25, y: flow.y + 0.12, w: 5.5, h: 0.3, fontSize: 13, bold: true, color: NAVY, fontFace: FONT,
    });
    s.addText(
      flow.items.map((text) => ({ text, options: { bullet: { code: '2022' }, breakLine: true } })),
      {
        x: flow.x + 0.28, y: flow.y + 0.5, w: 5.5, h: 1.2,
        fontSize: 9.6, color: SLATE, fontFace: FONT, lineSpacingMultiple: 1.05,
      },
    );
  });

  s.addShape(pptx.ShapeType.roundRect, {
    x: 0.55, y: 5.6, w: 12.25, h: 1.1, fill: { color: LIGHT }, line: { color: CARD_LINE, width: 1.25 }, shadow: SHADOW, rectRadius: 0.08,
  });
  s.addText('Inventario y dashboard', {
    x: 0.75, y: 5.72, w: 4, h: 0.28, fontSize: 11.5, bold: true, color: NAVY, fontFace: FONT,
  });
  s.addText(
    'Stock mínimo, entradas/salidas y alertas de vencimiento. El dashboard calcula métricas y gráficos distintos para ADMIN, VETERINARIO, RECEPCIÓN y TUTOR.',
    { x: 0.75, y: 6.0, w: 11.8, h: 0.55, fontSize: 9.8, color: SLATE, fontFace: FONT, valign: 'middle' },
  );
  s.addNotes(
    `Además del registro, el sistema tiene flujos completos. En citas, el tutor solicita una cita y queda en estado PENDIENTE; recepción o el veterinario la confirman; cuando se atiende pasa a ATENDIDA; el tutor puede cancelar solo las suyas. El calendario muestra una vista mensual filtrada por rol.\n\n` +
    `En historial clínico, el veterinario registra cada consulta con motivo, diagnóstico, tratamiento, receta, peso y notas. También registra vacunas con lote y próxima dosis. El tutor solo puede leer el historial de sus mascotas; no puede editarlo.\n\n` +
    `En adopciones, se publica una mascota con título y descripción. Cualquier usuario autenticado puede enviar una solicitud con sus datos. Administración o recepción la aprueba o rechaza. Al aprobar, la mascota cambia automáticamente a ADOPTADO y la publicación a ADOPTADO.\n\n` +
    `En mensajería, tutor y veterinario tienen un chat directo. Se pueden enviar textos, emojis y audios grabados con MediaRecorder, con un máximo de 90 segundos. Hay un canal de emergencias separado que pide confirmación antes de enviar y muestra un aviso. Las llamadas se coordinan dentro de la app con estados SOLICITADA, ACEPTADA y FINALIZADA, y un enlace tel: como respaldo.\n\n` +
    `Inventario controla stock mínimo, movimientos y alertas. El dashboard calcula métricas y gráficos distintos según el rol. Todo esto se apoya en las mismas tablas y en el alcance por rol del backend.`,
  );
}

/* ------------------------------------------------------------------ */
/* 9. App móvil                                                        */
/* ------------------------------------------------------------------ */
{
  const s = pptx.addSlide();
  header(s, 'Android', 'La app móvil: el mismo frontend, empaquetado con Capacitor', 9);

  s.addText('Cómo funciona', {
    x: 0.55, y: 1.5, w: 6, h: 0.3, fontSize: 13, bold: true, color: NAVY, fontFace: FONT,
  });
  const steps = [
    ['React', 'El frontend se compila con Vite a HTML, CSS y JS.'],
    ['Capacitor', 'Copia ese build dentro de un proyecto Android nativo.'],
    ['WebView', 'Android abre la app en una WebView con el diseño original.'],
    ['API', 'La app llama a la API HTTPS usando VITE_API_URL.'],
  ];
  steps.forEach(([title, text], index) => {
    const y = 1.95 + index * 0.92;
    s.addShape(pptx.ShapeType.roundRect, {
      x: 0.55, y, w: 5.9, h: 0.74, fill: { color: WHITE }, line: { color: CARD_LINE, width: 1.25 }, shadow: SHADOW, rectRadius: 0.08,
    });
    s.addShape(pptx.ShapeType.ellipse, {
      x: 0.7, y: y + 0.18, w: 0.38, h: 0.38, fill: { color: TEAL }, line: { color: TEAL },
    });
    s.addText(String(index + 1), {
      x: 0.7, y: y + 0.23, w: 0.38, h: 0.26, fontSize: 10, bold: true, color: WHITE, align: 'center', fontFace: FONT,
    });
    s.addText(title, {
      x: 1.22, y: y + 0.1, w: 5.0, h: 0.26, fontSize: 11, bold: true, color: NAVY, fontFace: FONT,
    });
    s.addText(text, {
      x: 1.22, y: y + 0.36, w: 5.0, h: 0.3, fontSize: 9, color: SLATE_LIGHT, fontFace: FONT,
    });
  });

  table(s, {
    x: 6.85, y: 1.5, w: 5.95,
    colW: [2.1, 3.85],
    fontSize: 9.2,
    rowH: 0.36,
    rows: [
      ['Dato', 'Valor'],
      ['Paquete', 'com.sica.app'],
      ['Nombre', 'SICA'],
      ['Versión', '1.0 (versionCode 1)'],
      ['Android mínimo', '7.0 (API 24)'],
      ['Compilado con', 'SDK 36 · Gradle 8.14 · JDK 21'],
      ['Tamaño del APK', '≈ 8 MB'],
      ['API', 'VITE_API_URL en .env.mobile'],
      ['Icono / splash', 'Generados desde frontend/assets'],
    ],
  });

  s.addShape(pptx.ShapeType.roundRect, {
    x: 6.85, y: 5.15, w: 5.95, h: 1.55, fill: { color: 'F0FDFA' }, line: { color: '99F6E4' }, rectRadius: 0.08,
  });
  s.addText('Compilación', {
    x: 7.05, y: 5.25, w: 5.5, h: 0.28, fontSize: 11, bold: true, color: TEAL_DARK, fontFace: FONT,
  });
  s.addText(
    'npm run mobile:sync   →   compila React y sincroniza Android\nnpm run mobile:apk    →   gradlew assembleDebug\nAPK: android/app/build/outputs/apk/debug/app-debug.apk',
    { x: 7.05, y: 5.58, w: 5.55, h: 1.0, fontSize: 8.8, color: SLATE, fontFace: 'Consolas', lineSpacingMultiple: 1.2 },
  );
  s.addNotes(
    `La app móvil no es una reescritura nativa: es la misma aplicación React empaquetada con Capacitor. Esto fue una decisión de tiempo y consistencia: un solo código mantiene la web y el celular sincronizados.\n\n` +
    `El proceso es: primero se compila React con Vite en modo mobile. Ese build usa la variable VITE_API_URL, que apunta a la URL HTTPS de la API. Luego Capacitor copia esos archivos al proyecto Android en frontend/android/app/src/main/assets/public. Finalmente Gradle compila el APK. La app abre una WebView que ejecuta el mismo HTML, CSS y JavaScript que la web, y se comunica con la API por HTTPS.\n\n` +
    `El APK tiene el paquete com.sica.app, nombre SICA, versión 1.0, Android mínimo 7.0 (API 24) y pesa alrededor de 8 MB. Se compiló con Android SDK 36, Gradle 8.14 y JDK 21. El icono y la pantalla de inicio se generaron desde el logo de SICA con capacitor-assets.\n\n` +
    `La app no permite tráfico sin cifrar: exige HTTPS y declara el permiso de Internet. El APK que generamos es de depuración, firmado con la clave de debug; sirve para instalar y probar. Para Google Play habría que firmarlo con una clave de producción y subir un AAB.\n\n` +
    `El APK se puede descargar desde la misma web, en el botón Descargar APK. Si cambia la URL del servidor, se edita .env.mobile, se ejecuta mobile:sync y se vuelve a compilar.`,
  );
}

/* ------------------------------------------------------------------ */
/* 10. Despliegue                                                      */
/* ------------------------------------------------------------------ */
{
  const s = pptx.addSlide();
  header(s, 'Publicación', 'HTTPS ahora y despliegue permanente', 10);

  card(s, {
    x: 0.55, y: 1.5, w: 5.95, h: 4.15, fill: 'F0FDFA', line: '2DD4BF', lineWidth: 1.5,
    title: 'Demo actual: túnel HTTPS', titleColor: TEAL_DARK, icon: '🔗',
    body: [
      'cloudflared crea un túnel desde tu PC a trycloudflare.com.',
      'El backend Express sirve la web y la API en el puerto 4000.',
      'La base demo está separada de la base local.',
      'Funciona mientras la PC y el túnel estén activos.',
      'Si se cae, se reinicia y la URL puede cambiar.',
    ],
  });
  s.addText('Link de la demo', {
    x: 0.8, y: 4.95, w: 5.4, h: 0.25, fontSize: 9.5, bold: true, color: TEAL_DARK, fontFace: FONT,
  });
  s.addText('alternatives-implies-give-dated.trycloudflare.com', {
    x: 0.8, y: 5.2, w: 5.45, h: 0.4, fontSize: 10.5, bold: true, color: NAVY, fontFace: 'Consolas',
  });

  card(s, {
    x: 6.85, y: 1.5, w: 5.95, h: 4.15, fill: 'FFF7ED', line: 'FB923C', lineWidth: 1.5,
    title: 'Permanente: Render + PostgreSQL', titleColor: '9A3412', icon: '☁️',
    body: [
      'render.yaml define la web, la base y las variables.',
      'Build: instala, prepara PostgreSQL, crea el admin y compila.',
      'Start: Express sirve API + frontend en el mismo dominio.',
      'HTTPS automático y URL fija de Render.',
      'GitHub es opcional para exponer; solo se usa para desplegar.',
    ],
  });

  s.addShape(pptx.ShapeType.roundRect, {
    x: 0.55, y: 5.95, w: 12.25, h: 0.75, fill: { color: LIGHT }, line: { color: CARD_LINE, width: 1.25 }, shadow: SHADOW, rectRadius: 0.08,
  });
  s.addText(
    'Para la exposición no hace falta GitHub: el link del túnel y el APK ya funcionan. GitHub solo se necesita para tener un link permanente en Render.',
    { x: 0.8, y: 6.08, w: 11.8, h: 0.5, fontSize: 10.2, color: NAVY, fontFace: FONT, valign: 'middle' },
  );
  s.addNotes(
    `Ahora mismo la demo funciona con un túnel de Cloudflare. cloudflared abre una conexión desde tu computadora hacia trycloudflare.com y le asigna una URL HTTPS. El backend Express sigue corriendo en localhost:4000 y sirve tanto la API como el frontend compilado. La base que usa esta demo es una base separada, demo-tunnel.db, para no exponer la base de desarrollo.\n\n` +
    `La ventaja del túnel es que no requiere cuenta ni configuración y da HTTPS real. La desventaja es que es temporal: depende de que la PC esté encendida, conectada y con los procesos de Node y cloudflared activos. Si se apaga o se duerme, el link deja de responder. Al reiniciarlo, Cloudflare puede asignar una URL distinta.\n\n` +
    `Para un link permanente, el proyecto ya incluye render.yaml, un Blueprint de Render. Render crea un servicio web y una base PostgreSQL, ejecuta el build y publica con HTTPS automático. El build instala dependencias, genera el esquema PostgreSQL, crea el administrador si la base está vacía y compila React. El start levanta Express, que sirve la API y el frontend en el mismo dominio.\n\n` +
    `GitHub no es necesario para la exposición. Solo es necesario si queremos que Render tome el código y nos dé una URL fija. Con el túnel y el APK ya se puede demostrar todo.`,
  );
}

/* ------------------------------------------------------------------ */
/* 11. Demo y cierre                                                   */
/* ------------------------------------------------------------------ */
{
  const s = pptx.addSlide();
  header(s, 'Demostración', 'Guion de demo y conclusiones', 11);

  s.addText('Orden sugerido para la demo', {
    x: 0.55, y: 1.5, w: 6, h: 0.3, fontSize: 13, bold: true, color: NAVY, fontFace: FONT,
  });
  const demo = [
    'Abrir el link HTTPS y mostrar el login.',
    'Entrar como admin y recorrer el dashboard.',
    'Abrir Crear cuenta y registrar un tutor.',
    'Crear una mascota y solicitar una cita.',
    'Entrar como veterinario y atender la cita.',
    'Descargar el APK desde la web y mostrarlo en el celular.',
  ];
  demo.forEach((text, index) => {
    const y = 1.92 + index * 0.55;
    s.addShape(pptx.ShapeType.ellipse, {
      x: 0.55, y, w: 0.34, h: 0.34, fill: { color: TEAL }, line: { color: TEAL },
    });
    s.addText(String(index + 1), {
      x: 0.55, y: y + 0.045, w: 0.34, h: 0.25, fontSize: 9.5, bold: true, color: WHITE, align: 'center', fontFace: FONT,
    });
    s.addText(text, {
      x: 1.02, y: y - 0.02, w: 5.6, h: 0.4, fontSize: 9.8, color: SLATE, fontFace: FONT, valign: 'middle',
    });
  });

  table(s, {
    x: 6.95, y: 1.5, w: 5.85,
    colW: [2.2, 2.5, 1.15],
    fontSize: 9,
    rowH: 0.36,
    rows: [
      ['Rol', 'Correo', 'Clave'],
      ['Administrador', 'admin@sica.com', 'Sica-w4qnjo9s'],
      ['Veterinario', 'vet@sica.com', 'vet123'],
      ['Recepción', 'recepcion@sica.com', 'recepcion123'],
      ['Tutor', 'tutor@sica.com', 'tutor123'],
    ],
  });

  card(s, {
    x: 6.95, y: 3.65, w: 5.85, h: 1.55, fill: 'F0FDF4', line: '4ADE80', lineWidth: 1.5,
    title: 'Logros del proyecto', titleColor: GREEN,
    body: [
      'Full-stack con roles y alcance real en el backend.',
      'Web responsive + APK Android con el mismo código.',
      'Base de datos modelada, seed y despliegue con HTTPS.',
    ],
  });
  card(s, {
    x: 6.95, y: 5.35, w: 5.85, h: 1.35, fill: 'FEF2F2', line: 'F87171', lineWidth: 1.5,
    title: 'Limitaciones y siguientes pasos', titleColor: '991B1B',
    body: [
      'Verificación de correo y aprobación de personal.',
      'APK firmado para Google Play y backups de la base.',
      'Link permanente en Render y monitoreo.',
    ],
  });
  s.addNotes(
    `Para la demo sugiero este orden: primero abrir el link y mostrar el login con las dos pestañas. Entrar como administrador para mostrar el dashboard y los módulos. Luego abrir Crear cuenta y registrar un tutor nuevo, mostrando que solo hay tres roles y que el admin no aparece. Con ese tutor, crear una mascota y solicitar una cita. Después entrar como veterinario para ver la cita asignada y atenderla. Finalmente, descargar el APK desde el botón de la web y abrirlo en el celular para mostrar que es la misma aplicación.\n\n` +
    `Las cuentas demo son: admin@sica.com con la clave que aparece en pantalla, vet@sica.com / vet123, recepcion@sica.com / recepcion123 y tutor@sica.com / tutor123.\n\n` +
    `Los logros son: un sistema full-stack con autenticación y roles, una base de datos bien modelada, una web responsive y una app Android que reutiliza el mismo código. También logramos HTTPS y un APK instalable.\n\n` +
    `Las limitaciones son honestas: el registro de personal es público, no hay verificación de correo, el APK es de depuración y el link de la demo es temporal. Los siguientes pasos serían aprobación de cuentas, verificación por correo, firma para Google Play, backups y un despliegue permanente en Render.`,
  );
}

/* ------------------------------------------------------------------ */
/* 12. Preguntas frecuentes                                            */
/* ------------------------------------------------------------------ */
{
  const s = pptx.addSlide();
  header(s, 'Defensa del proyecto', 'Preguntas frecuentes y respuestas clave', 12);

  const qa = [
    ['¿Por qué SQLite y PostgreSQL?', 'SQLite para desarrollo sin instalación; PostgreSQL en producción por persistencia y concurrencia. El esquema es el mismo.'],
    ['¿Por qué Prisma?', 'Modelo declarativo, cliente tipado, relaciones y migraciones/db push; menos SQL repetitivo y menos errores.'],
    ['¿Por qué JWT y no sesiones?', 'La API es stateless y la consumen web y app; el token viaja en Bearer y expira en 12 h.'],
    ['¿Cómo se protegen las contraseñas?', 'bcrypt con 10 rondas; nunca se guarda ni se devuelve la contraseña en texto plano.'],
    ['¿Por qué Capacitor?', 'Reutiliza el 100% del frontend y genera un APK real; una reescritura nativa duplicaría el trabajo.'],
    ['¿La app funciona sin internet?', 'La interfaz se abre, pero los datos requieren la API. No hay sincronización offline.'],
    ['¿Qué pasa si cae el túnel?', 'El link deja de responder; se reinicia cloudflared y puede cambiar la URL. Para producción, Render.'],
    ['¿Escala para una clínica?', 'Sí para una clínica mediana; el siguiente paso sería PostgreSQL gestionado, índices y backups.'],
  ];
  qa.forEach(([question, answer], index) => {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = 0.55 + col * 6.2;
    const y = 1.5 + row * 1.32;
    s.addShape(pptx.ShapeType.roundRect, {
      x, y, w: 5.95, h: 1.18, fill: { color: WHITE }, line: { color: CARD_LINE, width: 1.25 }, shadow: SHADOW, rectRadius: 0.08,
    });
    s.addText(question, {
      x: x + 0.16, y: y + 0.12, w: 5.63, h: 0.3, fontSize: 10.5, bold: true, color: TEAL_DARK, fontFace: FONT,
    });
    s.addText(answer, {
      x: x + 0.16, y: y + 0.44, w: 5.63, h: 0.65, fontSize: 8.8, color: SLATE, fontFace: FONT, lineSpacingMultiple: 1.05,
    });
  });
  s.addNotes(
    `Estas son las preguntas más probables y sus respuestas cortas. Si preguntan por la base de datos: usamos SQLite en desarrollo porque es un archivo y no requiere servidor; PostgreSQL en producción porque Render no conserva archivos y necesitamos persistencia. El esquema es el mismo y un script cambia el provider.\n\n` +
    `Si preguntan por Prisma: es un ORM que permite definir el modelo en un archivo, genera un cliente con tipos y maneja relaciones y restricciones. Reduce el SQL manual y los errores.\n\n` +
    `Si preguntan por JWT: la API no guarda sesiones en memoria; el token firmado contiene el id y el rol, expira en 12 horas y se envía en el header Authorization. El backend verifica la firma y que el usuario siga activo.\n\n` +
    `Si preguntan por contraseñas: se cifran con bcrypt y 10 rondas; el hash nunca se devuelve al cliente.\n\n` +
    `Si preguntan por Capacitor: elegimos reutilizar el frontend para tener web y app con un solo código. La app abre una WebView y consume la misma API. No es una app nativa pura, pero es un APK real y funcional.\n\n` +
    `Si preguntan por offline: la interfaz carga, pero los datos necesitan internet porque la base está en el servidor. No implementamos sincronización offline.\n\n` +
    `Si preguntan por el túnel: es temporal, depende de la PC. Para producción está Render con HTTPS y PostgreSQL. Si preguntan por escala: para una clínica mediana es suficiente; se puede migrar a un PostgreSQL gestionado, agregar índices y backups.`,
  );
}

await pptx.writeFile({ fileName: OUT });
console.log(`Presentación generada: ${OUT}`);

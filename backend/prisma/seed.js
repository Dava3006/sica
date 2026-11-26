import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const hash = (password) => bcrypt.hashSync(password, 10);

const at = (offsetDays, hour = 10, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  date.setHours(hour, minute, 0, 0);
  return date;
};

const yearsAgo = (years, extraMonths = 0) => {
  const date = new Date();
  date.setFullYear(date.getFullYear() - years);
  date.setMonth(date.getMonth() - extraMonths);
  return date;
};

async function main() {
  console.log('Limpiando datos anteriores...');
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.adoptionRequest.deleteMany();
  await prisma.adoption.deleteMany();
  await prisma.vaccination.deleteMany();
  await prisma.clinicalRecord.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.pet.deleteMany();
  await prisma.owner.deleteMany();
  await prisma.inventoryItem.deleteMany();
  await prisma.user.deleteMany();

  console.log('Creando usuarios...');
  const admin = await prisma.user.create({
    data: {
      name: 'Ana Torres',
      email: 'admin@sica.com',
      passwordHash: hash('admin123'),
      role: 'ADMIN',
      phone: '+51 987 654 321',
    },
  });
  const vet = await prisma.user.create({
    data: {
      name: 'Dr. Carlos Mendoza',
      email: 'vet@sica.com',
      passwordHash: hash('vet123'),
      role: 'VETERINARIO',
      phone: '+51 976 221 118',
    },
  });
  const vet2 = await prisma.user.create({
    data: {
      name: 'Dra. Paola Ríos',
      email: 'paola@sica.com',
      passwordHash: hash('vet123'),
      role: 'VETERINARIO',
      phone: '+51 965 330 207',
    },
  });
  const recepcion = await prisma.user.create({
    data: {
      name: 'Lucía Ramos',
      email: 'recepcion@sica.com',
      passwordHash: hash('recepcion123'),
      role: 'RECEPCION',
      phone: '+51 954 887 003',
    },
  });
  const tutor = await prisma.user.create({
    data: {
      name: 'María Fernández',
      email: 'tutor@sica.com',
      passwordHash: hash('tutor123'),
      role: 'TUTOR',
      phone: '+51 987 112 233',
    },
  });

  console.log('Creando tutores...');
  const maria = await prisma.owner.create({
    data: {
      fullName: 'María Fernández',
      documentId: '45872133',
      phone: '+51 987 112 233',
      email: 'maria.fernandez@email.com',
      address: 'Av. Los Cedros 245, San Isidro',
      notes: 'Tutora frecuente. Prefiere recordatorios por WhatsApp.',
      userId: tutor.id,
    },
  });
  const jorge = await prisma.owner.create({
    data: {
      fullName: 'Jorge Salazar',
      documentId: '40219875',
      phone: '+51 955 887 441',
      email: 'jorge.salazar@email.com',
      address: 'Calle Las Begonias 812, Miraflores',
    },
  });
  const camila = await prisma.owner.create({
    data: {
      fullName: 'Camila Rojas',
      documentId: '73451209',
      phone: '+51 912 334 556',
      email: 'camila.rojas@email.com',
      address: 'Jr. Amazonas 120, Cercado',
    },
  });
  const andres = await prisma.owner.create({
    data: {
      fullName: 'Andrés Paredes',
      documentId: '28567431',
      phone: '+51 999 120 340',
      email: 'andres.paredes@email.com',
      address: 'Av. Arequipa 1890, Lince',
    },
  });
  const valentina = await prisma.owner.create({
    data: {
      fullName: 'Valentina Cruz',
      documentId: '75643210',
      phone: '+51 934 220 118',
      email: 'valentina.cruz@email.com',
      address: 'Calle Los Álamos 55, Surco',
    },
  });
  const diego = await prisma.owner.create({
    data: {
      fullName: 'Diego Herrera',
      documentId: '46781235',
      phone: '+51 981 445 772',
      email: 'diego.herrera@email.com',
      address: 'Av. Universitaria 3400, Los Olivos',
    },
  });

  console.log('Creando mascotas...');
  const luna = await prisma.pet.create({
    data: {
      name: 'Luna',
      species: 'Perro',
      breed: 'Labrador Retriever',
      sex: 'HEMBRA',
      birthDate: yearsAgo(3, 2),
      weightKg: 24.5,
      color: 'Crema',
      microchip: '982000123456789',
      status: 'ACTIVO',
      ownerId: maria.id,
      notes: 'Alergia leve a la proteína de pollo.',
    },
  });
  const milo = await prisma.pet.create({
    data: {
      name: 'Milo',
      species: 'Gato',
      breed: 'Mestizo',
      sex: 'MACHO',
      birthDate: yearsAgo(2, 4),
      weightKg: 4.2,
      color: 'Gris atigrado',
      microchip: '982000987654321',
      status: 'ACTIVO',
      ownerId: maria.id,
    },
  });
  const rocky = await prisma.pet.create({
    data: {
      name: 'Rocky',
      species: 'Perro',
      breed: 'Bulldog Francés',
      sex: 'MACHO',
      birthDate: yearsAgo(5, 1),
      weightKg: 12.8,
      color: 'Atigrado',
      microchip: '982000456123789',
      status: 'ACTIVO',
      ownerId: jorge.id,
      notes: 'Displasia de cadera grado I. Control de peso.',
    },
  });
  const coco = await prisma.pet.create({
    data: {
      name: 'Coco',
      species: 'Ave',
      breed: 'Amazona',
      sex: 'MACHO',
      birthDate: yearsAgo(6),
      weightKg: 0.42,
      color: 'Verde',
      status: 'ACTIVO',
      ownerId: andres.id,
    },
  });
  const burbuja = await prisma.pet.create({
    data: {
      name: 'Burbuja',
      species: 'Pez',
      breed: 'Goldfish',
      sex: 'HEMBRA',
      birthDate: yearsAgo(0, 6),
      weightKg: 0.05,
      color: 'Naranja',
      status: 'ACTIVO',
      ownerId: valentina.id,
    },
  });
  const toby = await prisma.pet.create({
    data: {
      name: 'Toby',
      species: 'Perro',
      breed: 'Beagle',
      sex: 'MACHO',
      birthDate: yearsAgo(2, 3),
      weightKg: 11.4,
      color: 'Tricolor',
      microchip: '982000321654987',
      status: 'ACTIVO',
      ownerId: diego.id,
    },
  });
  const canela = await prisma.pet.create({
    data: {
      name: 'Canela',
      species: 'Otro',
      breed: 'Conejo enano',
      sex: 'HEMBRA',
      birthDate: yearsAgo(1, 2),
      weightKg: 1.6,
      color: 'Marrón',
      status: 'ACTIVO',
      ownerId: camila.id,
    },
  });
  const kira = await prisma.pet.create({
    data: {
      name: 'Kira',
      species: 'Perro',
      breed: 'Border Collie',
      sex: 'HEMBRA',
      birthDate: yearsAgo(1, 6),
      weightKg: 16.3,
      color: 'Negro y blanco',
      microchip: '982000777888999',
      status: 'EN_ADOPCION',
      notes: 'Muy activa, ideal para familias con espacio y tiempo para ejercicio.',
    },
  });
  const nube = await prisma.pet.create({
    data: {
      name: 'Nube',
      species: 'Gato',
      breed: 'Siamés',
      sex: 'HEMBRA',
      birthDate: yearsAgo(1),
      weightKg: 3.1,
      color: 'Blanco',
      status: 'EN_ADOPCION',
      notes: 'Tranquila y sociable con niños.',
    },
  });
  const simon = await prisma.pet.create({
    data: {
      name: 'Simón',
      species: 'Perro',
      breed: 'Mestizo',
      sex: 'MACHO',
      birthDate: yearsAgo(4, 2),
      weightKg: 18.2,
      color: 'Marrón',
      status: 'EN_ADOPCION',
      notes: 'Rescatado. Sociable con otros perros.',
    },
  });
  const mango = await prisma.pet.create({
    data: {
      name: 'Mango',
      species: 'Perro',
      breed: 'Golden Retriever',
      sex: 'MACHO',
      birthDate: yearsAgo(2, 6),
      weightKg: 28,
      color: 'Dorado',
      status: 'ADOPTADO',
    },
  });

  console.log('Creando citas...');
  const appointmentData = [
    { petId: luna.id, vetId: vet.id, days: 0, hour: 9, type: 'CONSULTA', reason: 'Control anual y revisión dental', status: 'CONFIRMADA' },
    { petId: rocky.id, vetId: vet.id, days: 0, hour: 10, minute: 30, type: 'VACUNACION', reason: 'Refuerzo vacuna antirrábica', status: 'PENDIENTE' },
    { petId: milo.id, vetId: vet2.id, days: 0, hour: 12, type: 'CONSULTA', reason: 'Revisión por pérdida de apetito', status: 'CONFIRMADA' },
    { petId: toby.id, vetId: vet2.id, days: 0, hour: 15, minute: 30, type: 'ESTETICA', reason: 'Baño y corte de uñas', status: 'CONFIRMADA' },
    { petId: coco.id, vetId: vet.id, days: 1, hour: 10, type: 'CONSULTA', reason: 'Chequeo de plumaje', status: 'PENDIENTE' },
    { petId: burbuja.id, vetId: vet2.id, days: 1, hour: 11, minute: 30, type: 'CONSULTA', reason: 'Evaluación de aleta caudal', status: 'PENDIENTE' },
    { petId: canela.id, vetId: vet.id, days: 2, hour: 9, minute: 30, type: 'VACUNACION', reason: 'Vacuna mixomatosis', status: 'CONFIRMADA' },
    { petId: luna.id, vetId: vet.id, days: 5, hour: 8, minute: 30, type: 'CIRUGIA', reason: 'Limpieza dental programada', status: 'PENDIENTE' },
    { petId: kira.id, vetId: vet2.id, days: 7, hour: 10, type: 'CONSULTA', reason: 'Evaluación pre-adopción', status: 'PENDIENTE' },
    { petId: luna.id, vetId: vet.id, days: -30, hour: 11, type: 'CONSULTA', reason: 'Vómito y diarrea', status: 'ATENDIDA' },
    { petId: rocky.id, vetId: vet.id, days: -60, hour: 16, type: 'CONSULTA', reason: 'Cojera del miembro posterior', status: 'ATENDIDA' },
    { petId: milo.id, vetId: vet2.id, days: -12, hour: 9, type: 'VACUNACION', reason: 'Triple felina', status: 'ATENDIDA' },
    { petId: toby.id, vetId: vet.id, days: -7, hour: 17, type: 'CONSULTA', reason: 'Picazón de oídos', status: 'ATENDIDA' },
    { petId: canela.id, vetId: vet2.id, days: -3, hour: 12, type: 'CONSULTA', reason: 'Revisión general', status: 'CANCELADA' },
  ];

  for (const item of appointmentData) {
    await prisma.appointment.create({
      data: {
        petId: item.petId,
        veterinarianId: item.vetId,
        dateTime: at(item.days, item.hour, item.minute ?? 0),
        type: item.type,
        reason: item.reason,
        status: item.status,
      },
    });
  }

  // Historial de citas para el gráfico del dashboard
  const petsForHistory = [luna.id, milo.id, rocky.id, toby.id, coco.id, canela.id];
  const historyOffsets = [-18, -27, -42, -58, -72, -88, -103, -118, -132, -147, -162, -176];
  for (let index = 0; index < historyOffsets.length; index += 1) {
    const offset = historyOffsets[index];
    await prisma.appointment.create({
      data: {
        petId: petsForHistory[index % petsForHistory.length],
        veterinarianId: index % 2 === 0 ? vet.id : vet2.id,
        dateTime: at(offset, 9 + (index % 7), 0),
        type: index % 4 === 0 ? 'VACUNACION' : 'CONSULTA',
        reason: index % 4 === 0 ? 'Control de vacunas' : 'Consulta de control',
        status: 'ATENDIDA',
      },
    });
  }

  console.log('Creando historial clínico...');
  const clinicalRecords = [
    {
      petId: luna.id,
      vetId: vet.id,
      days: -30,
      reason: 'Vómito y diarrea de 24 horas',
      diagnosis: 'Gastroenteritis aguda',
      treatment: 'Dieta blanda, hidratación y antiemético',
      prescription: 'Metoclopramida 10 mg cada 8 h por 3 días',
      weightKg: 24.5,
      notes: 'Se recomienda control en 7 días si persisten los síntomas.',
    },
    {
      petId: luna.id,
      vetId: vet.id,
      days: -120,
      reason: 'Control anual',
      diagnosis: 'Paciente sana, condición corporal ideal',
      treatment: 'Sin tratamiento',
      weightKg: 23.8,
      notes: 'Vacunas al día. Se recomienda limpieza dental.',
    },
    {
      petId: rocky.id,
      vetId: vet.id,
      days: -60,
      reason: 'Cojera del miembro posterior',
      diagnosis: 'Displasia de cadera grado I',
      treatment: 'Condroprotector y control de peso',
      prescription: 'Meloxicam 1 mg/kg cada 24 h por 5 días',
      weightKg: 13.1,
    },
    {
      petId: milo.id,
      vetId: vet2.id,
      days: -12,
      reason: 'Pérdida de apetito y decaimiento',
      diagnosis: 'Gastritis leve',
      treatment: 'Dieta húmeda y omeprazol',
      prescription: 'Omeprazol 1 mg/kg cada 24 h por 5 días',
      weightKg: 4.2,
    },
    {
      petId: toby.id,
      vetId: vet.id,
      days: -7,
      reason: 'Picazón y secreción en ambos oídos',
      diagnosis: 'Otitis externa bilateral',
      treatment: 'Limpieza auricular y gotas óticas',
      prescription: 'Ciprofloxacino ótico 2 gotas cada 12 h por 7 días',
      weightKg: 11.4,
    },
    {
      petId: coco.id,
      vetId: vet.id,
      days: -90,
      reason: 'Chequeo de plumaje',
      diagnosis: 'Plumaje en buen estado',
      treatment: 'Sin tratamiento',
      weightKg: 0.42,
      notes: 'Reforzar dieta con frutas y verduras frescas.',
    },
    {
      petId: burbuja.id,
      vetId: vet2.id,
      days: -45,
      reason: 'Evaluación de aleta caudal',
      diagnosis: 'Desgaste leve de la aleta',
      treatment: 'Mejorar calidad del agua y revisar filtro',
      weightKg: 0.05,
    },
  ];

  for (const record of clinicalRecords) {
    await prisma.clinicalRecord.create({
      data: {
        petId: record.petId,
        veterinarianId: record.vetId,
        dateTime: at(record.days, 10, 30),
        reason: record.reason,
        diagnosis: record.diagnosis,
        treatment: record.treatment ?? null,
        prescription: record.prescription ?? null,
        weightKg: record.weightKg ?? null,
        notes: record.notes ?? null,
      },
    });
  }

  console.log('Creando vacunas...');
  const vaccinationData = [
    { petId: luna.id, vetId: vet.id, vaccine: 'Antirrábica', applied: -300, next: 65, lot: 'RAB-2025-118' },
    { petId: luna.id, vetId: vet.id, vaccine: 'Séxtuple canina', applied: -200, next: 165, lot: 'SEX-2025-042' },
    { petId: rocky.id, vetId: vet.id, vaccine: 'Antirrábica', applied: -320, next: 45, lot: 'RAB-2025-091' },
    { petId: rocky.id, vetId: vet.id, vaccine: 'Séxtuple canina', applied: -90, next: 275, lot: 'SEX-2025-233' },
    { petId: milo.id, vetId: vet2.id, vaccine: 'Triple felina', applied: -12, next: 353, lot: 'FEL-2026-010' },
    { petId: milo.id, vetId: vet2.id, vaccine: 'Antirrábica felina', applied: -180, next: 185, lot: 'RABF-2025-067' },
    { petId: toby.id, vetId: vet.id, vaccine: 'Antirrábica', applied: -150, next: 215, lot: 'RAB-2025-204' },
    { petId: coco.id, vetId: vet.id, vaccine: 'Polivalente aviar', applied: -100, next: 265, lot: 'AVI-2025-031' },
    { petId: kira.id, vetId: vet2.id, vaccine: 'Antirrábica', applied: -60, next: 305, lot: 'RAB-2025-310' },
  ];

  for (const vaccination of vaccinationData) {
    await prisma.vaccination.create({
      data: {
        petId: vaccination.petId,
        veterinarianId: vaccination.vetId,
        vaccine: vaccination.vaccine,
        appliedAt: at(vaccination.applied, 11, 0),
        nextDoseAt: at(vaccination.next, 11, 0),
        lot: vaccination.lot,
      },
    });
  }

  console.log('Creando adopciones...');
  const kiraAdoption = await prisma.adoption.create({
    data: {
      petId: kira.id,
      title: 'Kira busca una familia activa',
      description:
        'Border Collie de año y medio, muy energética e inteligente. Ideal para personas que disfruten de deportes caninos. Se entrega esterilizada, con vacunas al día y microchip.',
      status: 'EN_PROCESO',
    },
  });
  const nubeAdoption = await prisma.adoption.create({
    data: {
      petId: nube.id,
      title: 'Nube, una gata tranquila y cariñosa',
      description:
        'Siamés de un año, sociable con niños y otros gatos. Busca un hogar responsable donde pueda vivir dentro de casa. Incluye kit de bienvenida.',
      status: 'DISPONIBLE',
    },
  });
  const simonAdoption = await prisma.adoption.create({
    data: {
      petId: simon.id,
      title: 'Simón, el compañero perfecto',
      description:
        'Mestizo de cuatro años, rescatado y rehabilitado. Es sociable con otros perros y muy obediente. Busca una familia con patio y tiempo para paseos diarios.',
      status: 'DISPONIBLE',
    },
  });
  const mangoAdoption = await prisma.adoption.create({
    data: {
      petId: mango.id,
      title: 'Mango ya encontró su hogar',
      description:
        'Golden Retriever de dos años y medio que fue adoptado por la familia Fernández. Compartimos su historia para celebrar una adopción responsable.',
      status: 'ADOPTADO',
    },
  });

  await prisma.adoptionRequest.createMany({
    data: [
      {
        adoptionId: kiraAdoption.id,
        applicantName: 'Lucía Mendoza',
        phone: '+51 987 445 221',
        email: 'lucia.mendoza@email.com',
        message: 'Tengo experiencia con Border Collie y salgo a correr todos los días.',
        status: 'PENDIENTE',
      },
      {
        adoptionId: kiraAdoption.id,
        applicantName: 'Pablo Ríos',
        phone: '+51 955 120 448',
        email: 'pablo.rios@email.com',
        message: 'Vivo en una casa con jardín y dos niños mayores.',
        status: 'PENDIENTE',
      },
      {
        adoptionId: mangoAdoption.id,
        applicantUserId: tutor.id,
        applicantName: 'María Fernández',
        phone: '+51 987 112 233',
        email: 'maria.fernandez@email.com',
        message: 'Queremos darle un hogar definitivo a Mango.',
        status: 'APROBADA',
      },
    ],
  });

  console.log('Creando mensajería...');
  const consultChat = await prisma.conversation.create({
    data: {
      tutorId: tutor.id,
      vetId: vet.id,
      petId: luna.id,
      subject: 'Seguimiento de Luna',
      emergency: false,
      lastMessageAt: at(0, 8, 40),
      createdAt: at(-3, 9, 15),
    },
  });

  await prisma.message.createMany({
    data: [
      {
        conversationId: consultChat.id,
        senderId: vet.id,
        kind: 'TEXTO',
        body: 'Hola María, revisé los resultados de Luna y todo está dentro de los valores normales. 👌',
        readAt: at(-3, 9, 40),
        createdAt: at(-3, 9, 30),
      },
      {
        conversationId: consultChat.id,
        senderId: tutor.id,
        kind: 'TEXTO',
        body: '¡Qué alivio, doctor! 🙏 ¿Le sigo dando la misma comida?',
        readAt: at(-2, 18, 5),
        createdAt: at(-2, 18, 2),
      },
      {
        conversationId: consultChat.id,
        senderId: vet.id,
        kind: 'TEXTO',
        body: 'Sí, mantén la misma comida por dos semanas más y evita los premios con colorantes. En la próxima cita medimos su peso.',
        readAt: null,
        createdAt: at(-2, 18, 12),
      },
      {
        conversationId: consultChat.id,
        senderId: tutor.id,
        kind: 'TEXTO',
        body: 'Le adjunto en la ficha lo que comió hoy: sigue con buen apetito y mucha energía. 🐶',
        readAt: null,
        createdAt: at(0, 8, 40),
      },
    ],
  });

  const emergencyChat = await prisma.conversation.create({
    data: {
      tutorId: tutor.id,
      vetId: vet.id,
      petId: milo.id,
      subject: 'Emergencia con Milo',
      emergency: true,
      lastMessageAt: at(0, 7, 55),
      createdAt: at(0, 7, 40),
    },
  });

  const emergencyMessage = await prisma.message.create({
    data: {
      conversationId: emergencyChat.id,
      senderId: tutor.id,
      kind: 'TEXTO',
      body: 'Doctor, Milo mordisqueó una planta del jardín y lleva dos vómitos 😰 ¿Lo llevo a la clínica?',
      emergency: true,
      createdAt: at(0, 7, 41),
    },
  });

  await prisma.message.createMany({
    data: [
      {
        conversationId: emergencyChat.id,
        senderId: vet.id,
        kind: 'TEXTO',
        body: 'Tráelo ahora mismo. No le des comida ni agua hasta que lo revisemos. ¿Está decaído o tiene la encía pálida?',
        emergency: true,
        readAt: null,
        createdAt: at(0, 7, 44),
      },
      {
        conversationId: emergencyChat.id,
        senderId: tutor.id,
        kind: 'LLAMADA',
        body: 'Llamada coordinada con el veterinario',
        callStatus: 'FINALIZADA',
        callStartedAt: at(0, 7, 50),
        callDuration: 186,
        emergency: true,
        readAt: null,
        createdAt: at(0, 7, 49),
      },
    ],
  });

  await prisma.message.update({
    where: { id: emergencyMessage.id },
    data: { readAt: at(0, 7, 46) },
  });

  console.log('Creando inventario...');
  const inventoryData = [
    { name: 'Amoxicilina 500 mg', category: 'MEDICAMENTO', sku: 'MED-001', unit: 'caja', stock: 18, minStock: 10, price: 12.5, expiryDays: 300, supplier: 'Farmacéutica VetPerú' },
    { name: 'Vacuna antirrábica', category: 'MEDICAMENTO', sku: 'MED-002', unit: 'frasco', stock: 6, minStock: 12, price: 28, expiryDays: 180, supplier: 'BioVet' },
    { name: 'Meloxicam 5 mg/ml', category: 'MEDICAMENTO', sku: 'MED-003', unit: 'frasco', stock: 4, minStock: 5, price: 35, expiryDays: 240, supplier: 'Farmacéutica VetPerú' },
    { name: 'Jeringas 5 ml', category: 'INSUMO', sku: 'INS-001', unit: 'caja', stock: 30, minStock: 15, price: 9.9, expiryDays: 900, supplier: 'Medical Supply' },
    { name: 'Guantes de nitrilo', category: 'INSUMO', sku: 'INS-002', unit: 'caja', stock: 8, minStock: 10, price: 18.5, expiryDays: null, supplier: 'Medical Supply' },
    { name: 'Alimento premium perro 15 kg', category: 'ALIMENTO', sku: 'ALI-001', unit: 'saco', stock: 12, minStock: 6, price: 89.9, expiryDays: 400, supplier: 'NutriPet' },
    { name: 'Alimento húmedo gato', category: 'ALIMENTO', sku: 'ALI-002', unit: 'lata', stock: 48, minStock: 24, price: 4.5, expiryDays: 500, supplier: 'NutriPet' },
    { name: 'Shampoo medicado', category: 'INSUMO', sku: 'INS-003', unit: 'botella', stock: 3, minStock: 6, price: 22, expiryDays: 365, supplier: 'PetCare' },
    { name: 'Ketamina 50 mg/ml', category: 'MEDICAMENTO', sku: 'MED-004', unit: 'frasco', stock: 2, minStock: 3, price: 48, expiryDays: 120, supplier: 'BioVet' },
    { name: 'Vitaminas caninas', category: 'MEDICAMENTO', sku: 'MED-005', unit: 'frasco', stock: 20, minStock: 8, price: 26, expiryDays: 420, supplier: 'NutriPet' },
    { name: 'Arena sanitaria', category: 'OTRO', sku: 'OTR-001', unit: 'bolsa', stock: 15, minStock: 10, price: 14.5, expiryDays: null, supplier: 'PetCare' },
    { name: 'Gasas estériles', category: 'INSUMO', sku: 'INS-004', unit: 'paquete', stock: 0, minStock: 10, price: 6.5, expiryDays: 700, supplier: 'Medical Supply' },
  ];

  const items = [];
  for (const item of inventoryData) {
    const created = await prisma.inventoryItem.create({
      data: {
        name: item.name,
        category: item.category,
        sku: item.sku,
        unit: item.unit,
        stock: item.stock,
        minStock: item.minStock,
        price: item.price,
        expiryDate: item.expiryDays ? at(item.expiryDays, 12, 0) : null,
        supplier: item.supplier,
      },
    });
    items.push(created);
  }

  const findItem = (sku) => items.find((item) => item.sku === sku);
  const movementData = [
    { sku: 'MED-001', type: 'ENTRADA', quantity: 20, days: -10, reason: 'Compra a proveedor', userId: admin.id },
    { sku: 'MED-001', type: 'SALIDA', quantity: 2, days: -2, reason: 'Receta de consulta', userId: vet.id },
    { sku: 'MED-002', type: 'SALIDA', quantity: 4, days: -1, reason: 'Campaña de vacunación', userId: vet.id },
    { sku: 'INS-001', type: 'ENTRADA', quantity: 30, days: -8, reason: 'Reposición de stock', userId: recepcion.id },
    { sku: 'INS-002', type: 'SALIDA', quantity: 2, days: -3, reason: 'Uso en consultorio', userId: vet2.id },
    { sku: 'MED-004', type: 'ENTRADA', quantity: 3, days: -15, reason: 'Compra a proveedor', userId: admin.id },
    { sku: 'MED-004', type: 'SALIDA', quantity: 1, days: -1, reason: 'Procedimiento quirúrgico', userId: vet.id },
    { sku: 'ALI-001', type: 'SALIDA', quantity: 1, days: -2, reason: 'Venta en recepción', userId: recepcion.id },
    { sku: 'INS-004', type: 'SALIDA', quantity: 5, days: -4, reason: 'Curaciones', userId: vet2.id },
    { sku: 'INS-003', type: 'SALIDA', quantity: 3, days: -5, reason: 'Baños medicados', userId: recepcion.id },
  ];

  for (const movement of movementData) {
    const item = findItem(movement.sku);
    if (!item) continue;
    await prisma.stockMovement.create({
      data: {
        itemId: item.id,
        type: movement.type,
        quantity: movement.quantity,
        reason: movement.reason,
        userId: movement.userId,
        createdAt: at(movement.days, 14, 0),
      },
    });
  }

  console.log('\n✔ Base de datos SICA lista con datos de demostración.');
  console.log('\n  Credenciales de acceso:');
  console.log('  ┌──────────────┬──────────────────────┬───────────────┐');
  console.log('  │ Rol          │ Email                │ Contraseña    │');
  console.log('  ├──────────────┼──────────────────────┼───────────────┤');
  console.log('  │ Administrador│ admin@sica.com       │ admin123      │');
  console.log('  │ Veterinario  │ vet@sica.com         │ vet123        │');
  console.log('  │ Recepción    │ recepcion@sica.com   │ recepcion123  │');
  console.log('  │ Tutor        │ tutor@sica.com       │ tutor123      │');
  console.log('  └──────────────┴──────────────────────┴───────────────┘\n');
}

main()
  .catch((error) => {
    console.error('Error al ejecutar el seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { Router } from 'express';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { requireAuth } from '../middleware/auth.js';
import { ownerForUser } from '../lib/scope.js';

const router = Router();
router.use(requireAuth);

const monthKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

const appointmentInclude = {
  pet: {
    select: {
      id: true,
      name: true,
      species: true,
      photoUrl: true,
      owner: { select: { id: true, fullName: true, phone: true } },
    },
  },
  veterinarian: { select: { id: true, name: true } },
};

router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const user = req.user;
    const isTutor = user.role === 'TUTOR';
    const isVet = user.role === 'VETERINARIO';
    const isStaff = ['ADMIN', 'VETERINARIO', 'RECEPCION'].includes(user.role);
    const owner = isTutor ? await ownerForUser(user) : null;

    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const months = [];
    for (let index = 5; index >= 0; index -= 1) {
      const month = new Date(now.getFullYear(), now.getMonth() - index, 1);
      const label = month.toLocaleDateString('es-ES', { month: 'short' }).replace('.', '');
      months.push({ key: monthKey(month), label: capitalize(label), total: 0 });
    }

    const petWhere = isTutor
      ? owner
        ? { ownerId: owner.id }
        : { id: '__sin_registros__' }
      : isVet
        ? {
            OR: [
              { appointments: { some: { veterinarianId: user.id } } },
              { clinicalRecords: { some: { veterinarianId: user.id } } },
              { vaccinations: { some: { veterinarianId: user.id } } },
            ],
          }
        : {};

    const appointmentWhere = isTutor
      ? owner
        ? { pet: { ownerId: owner.id } }
        : { id: '__sin_registros__' }
      : isVet
        ? { veterinarianId: user.id }
        : {};

    const recordWhere = isTutor
      ? owner
        ? { pet: { ownerId: owner.id } }
        : { id: '__sin_registros__' }
      : isVet
        ? { veterinarianId: user.id }
        : {};

    const requestWhere = isTutor
      ? { applicantUserId: user.id }
      : { status: 'PENDIENTE' };

    const [
      petCount,
      ownerCount,
      todayAppointments,
      pendingAppointments,
      availableAdoptions,
      pendingRequests,
      inventoryItems,
      upcoming,
      recentPets,
      petSpecies,
      recentRecords,
      monthAppointments,
      recentRequests,
      myAdoptionRequests,
      availableAdoptionsList,
      nextVaccinations,
    ] = await Promise.all([
      prisma.pet.count({ where: petWhere }),
      isStaff ? prisma.owner.count() : Promise.resolve(0),
      prisma.appointment.count({
        where: {
          ...appointmentWhere,
          dateTime: { gte: startOfDay, lte: endOfDay },
          status: { not: 'CANCELADA' },
        },
      }),
      prisma.appointment.count({
        where: {
          ...appointmentWhere,
          dateTime: { gte: now },
          status: { in: ['PENDIENTE', 'CONFIRMADA'] },
        },
      }),
      prisma.adoption.count({ where: { status: 'DISPONIBLE' } }),
      prisma.adoptionRequest.count({ where: requestWhere }),
      isStaff ? prisma.inventoryItem.findMany({ orderBy: { name: 'asc' } }) : Promise.resolve([]),
      prisma.appointment.findMany({
        where: {
          ...appointmentWhere,
          dateTime: { gte: now },
          status: { in: ['PENDIENTE', 'CONFIRMADA'] },
        },
        include: appointmentInclude,
        orderBy: { dateTime: 'asc' },
        take: 6,
      }),
      prisma.pet.findMany({
        where: petWhere,
        include: { owner: { select: { id: true, fullName: true, phone: true } } },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      prisma.pet.findMany({ where: petWhere, select: { species: true } }),
      prisma.clinicalRecord.findMany({
        where: recordWhere,
        include: {
          pet: { select: { id: true, name: true, species: true } },
          veterinarian: { select: { id: true, name: true } },
        },
        orderBy: { dateTime: 'desc' },
        take: 5,
      }),
      prisma.appointment.findMany({
        where: { ...appointmentWhere, dateTime: { gte: sixMonthsAgo } },
        select: { dateTime: true },
      }),
      prisma.adoptionRequest.findMany({
        where: requestWhere,
        include: {
          adoption: {
            include: {
              pet: { select: { id: true, name: true, species: true, photoUrl: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      isTutor
        ? prisma.adoptionRequest.findMany({
            where: { applicantUserId: user.id },
            include: {
              adoption: {
                include: {
                  pet: { select: { id: true, name: true, species: true, photoUrl: true } },
                },
              },
            },
            orderBy: { createdAt: 'desc' },
            take: 10,
          })
        : Promise.resolve([]),
      prisma.adoption.findMany({
        where: { status: 'DISPONIBLE' },
        include: {
          pet: {
            select: {
              id: true,
              name: true,
              species: true,
              breed: true,
              birthDate: true,
              photoUrl: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 3,
      }),
      isTutor && owner
        ? prisma.vaccination.findMany({
            where: {
              pet: { ownerId: owner.id },
              nextDoseAt: { gte: now },
            },
            include: { pet: { select: { id: true, name: true, species: true } } },
            orderBy: { nextDoseAt: 'asc' },
            take: 4,
          })
        : Promise.resolve([]),
    ]);

    const lowStockItems = inventoryItems
      .filter((item) => item.stock <= item.minStock)
      .sort((a, b) => a.stock / Math.max(a.minStock, 1) - b.stock / Math.max(b.minStock, 1))
      .slice(0, 6);

    const inventoryValue = inventoryItems.reduce(
      (total, item) => total + item.stock * item.price,
      0,
    );

    const speciesMap = new Map();
    for (const pet of petSpecies) {
      speciesMap.set(pet.species, (speciesMap.get(pet.species) || 0) + 1);
    }
    const species = [...speciesMap.entries()].map(([speciesName, count]) => ({
      species: speciesName,
      count,
    }));

    const appointmentsByMonth = months.map((month) => ({
      ...month,
      total: monthAppointments.filter((item) => monthKey(item.dateTime) === month.key).length,
    }));

    res.json({
      data: {
        role: user.role,
        counts: {
          pets: petCount,
          owners: ownerCount,
          todayAppointments,
          pendingAppointments,
          availableAdoptions,
          pendingRequests,
          lowStock: inventoryItems.filter((item) => item.stock <= item.minStock).length,
          inventoryItems: inventoryItems.length,
        },
        inventoryValue,
        upcoming,
        recentPets,
        lowStockItems,
        recentRecords,
        recentRequests,
        species,
        appointmentsByMonth,
        myAdoptionRequests,
        availableAdoptionsList,
        nextVaccinations,
      },
    });
  }),
);

export default router;

import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { requireAuth, requireStaff } from '../middleware/auth.js';
import { optionalDate, optionalId, optionalNumber, optionalString } from '../lib/validate.js';
import { canAccessPet, ownerForUser, petScopeFor } from '../lib/scope.js';

const router = Router();
router.use(requireAuth);

const SPECIES = ['Perro', 'Gato', 'Ave', 'Pez', 'Otro'];
const STATUSES = ['ACTIVO', 'EN_ADOPCION', 'ADOPTADO', 'FALLECIDO'];
const SEXES = ['MACHO', 'HEMBRA'];

const petFields = {
  name: z.string().trim().min(2, 'El nombre de la mascota es obligatorio'),
  species: z.enum(SPECIES),
  breed: optionalString,
  sex: z.enum(SEXES),
  birthDate: optionalDate,
  weightKg: optionalNumber,
  color: optionalString,
  microchip: optionalString,
  photoUrl: optionalString,
  status: z.enum(STATUSES),
  notes: optionalString,
  ownerId: optionalId,
};

const createSchema = z.object({
  ...petFields,
  sex: petFields.sex.default('MACHO'),
  status: petFields.status.default('ACTIVO'),
});

const updateSchema = z.object(petFields).partial();

const ownerSelect = { id: true, fullName: true, phone: true, email: true };

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const search = (req.query.search || '').toString().trim();
    const species = (req.query.species || '').toString().trim();
    const status = (req.query.status || '').toString().trim();
    const ownerId = (req.query.ownerId || '').toString().trim();
    const scope = await petScopeFor(req.user);

    const pets = await prisma.pet.findMany({
      where: {
        ...(species ? { species } : {}),
        ...(status ? { status } : {}),
        ...(ownerId ? { ownerId } : {}),
        ...scope,
        ...(search
          ? {
              OR: [
                { name: { contains: search } },
                { breed: { contains: search } },
                { microchip: { contains: search } },
                { owner: { fullName: { contains: search } } },
              ],
            }
          : {}),
      },
      include: {
        owner: { select: ownerSelect },
        adoption: { select: { id: true, status: true } },
        _count: { select: { appointments: true, clinicalRecords: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ data: pets });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const allowed = await canAccessPet(req.user, req.params.id);
    if (!allowed) throw new ApiError(404, 'Mascota no encontrada.');

    const pet = await prisma.pet.findUnique({
      where: { id: req.params.id },
      include: {
        owner: true,
        adoption: { include: { requests: { orderBy: { createdAt: 'desc' } } } },
        appointments: {
          include: { veterinarian: { select: { id: true, name: true } } },
          orderBy: { dateTime: 'desc' },
          take: 10,
        },
        clinicalRecords: {
          include: { veterinarian: { select: { id: true, name: true } } },
          orderBy: { dateTime: 'desc' },
          take: 10,
        },
        vaccinations: {
          include: { veterinarian: { select: { id: true, name: true } } },
          orderBy: { appliedAt: 'desc' },
        },
      },
    });
    return res.json({ data: pet });
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const payload = createSchema.parse(req.body);

    if (req.user.role === 'TUTOR') {
      const owner = await ownerForUser(req.user);
      if (!owner) {
        throw new ApiError(
          400,
          'Tu cuenta todavía no está vinculada a un registro de tutor. Contacta a recepción.',
        );
      }
      payload.ownerId = owner.id;
      payload.status = 'ACTIVO';
    }

    const pet = await prisma.pet.create({
      data: payload,
      include: { owner: { select: ownerSelect } },
    });
    res.status(201).json({ data: pet, message: 'Mascota registrada correctamente.' });
  }),
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const payload = updateSchema.parse(req.body);
    const allowed = await canAccessPet(req.user, req.params.id);
    if (!allowed) throw new ApiError(404, 'Mascota no encontrada.');

    if (req.user.role === 'TUTOR') {
      const owner = await ownerForUser(req.user);
      payload.ownerId = owner?.id ?? null;
      if (payload.status && !['ACTIVO', 'FALLECIDO'].includes(payload.status)) {
        throw new ApiError(400, 'Solo el personal de la clínica puede cambiar ese estado.');
      }
    }

    const pet = await prisma.pet.update({
      where: { id: req.params.id },
      data: payload,
      include: { owner: { select: ownerSelect } },
    });
    res.json({ data: pet, message: 'Mascota actualizada correctamente.' });
  }),
);

router.delete(
  '/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    await prisma.pet.delete({ where: { id: req.params.id } });
    res.status(204).end();
  }),
);

export default router;

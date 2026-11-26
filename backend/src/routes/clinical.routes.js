import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { requireAuth, requireStaff } from '../middleware/auth.js';
import { nullableDate, optionalId, optionalNumber, optionalString, requiredDate } from '../lib/validate.js';
import { clinicalScopeFor, vaccinationScopeFor } from '../lib/scope.js';

export const clinicalRouter = Router();
export const vaccinationRouter = Router();

clinicalRouter.use(requireAuth);
vaccinationRouter.use(requireAuth);

const clinicalFields = {
  petId: z.string().min(1, 'Selecciona una mascota'),
  veterinarianId: optionalId,
  dateTime: requiredDate,
  reason: z.string().trim().min(3, 'Indica el motivo de la consulta'),
  diagnosis: z.string().trim().min(3, 'El diagnóstico es obligatorio'),
  treatment: optionalString,
  prescription: optionalString,
  weightKg: optionalNumber,
  notes: optionalString,
};

const createClinicalSchema = z.object({
  ...clinicalFields,
  dateTime: nullableDate,
});
const updateClinicalSchema = z.object(clinicalFields).partial();

const clinicalInclude = {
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

clinicalRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const petId = (req.query.petId || '').toString().trim();
    const search = (req.query.search || '').toString().trim();
    const scope = await clinicalScopeFor(req.user);

    const records = await prisma.clinicalRecord.findMany({
      where: {
        ...(petId ? { petId } : {}),
        ...scope,
        ...(search
          ? {
              OR: [
                { reason: { contains: search } },
                { diagnosis: { contains: search } },
                { pet: { name: { contains: search } } },
              ],
            }
          : {}),
      },
      include: clinicalInclude,
      orderBy: { dateTime: 'desc' },
      take: 200,
    });

    res.json({ data: records });
  }),
);

clinicalRouter.post(
  '/',
  requireStaff,
  asyncHandler(async (req, res) => {
    const payload = createClinicalSchema.parse(req.body);
    if (!payload.dateTime) payload.dateTime = new Date();
    if (req.user.role === 'VETERINARIO' && !payload.veterinarianId) {
      payload.veterinarianId = req.user.id;
    }

    const pet = await prisma.pet.findUnique({ where: { id: payload.petId } });
    if (!pet) throw new ApiError(404, 'La mascota seleccionada no existe.');

    const record = await prisma.clinicalRecord.create({ data: payload, include: clinicalInclude });
    res.status(201).json({ data: record, message: 'Consulta registrada en el historial.' });
  }),
);

clinicalRouter.patch(
  '/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    const payload = updateClinicalSchema.parse(req.body);
    const current = await prisma.clinicalRecord.findUnique({ where: { id: req.params.id } });
    if (!current) throw new ApiError(404, 'Consulta no encontrada.');
    if (req.user.role === 'VETERINARIO' && current.veterinarianId !== req.user.id) {
      throw new ApiError(403, 'Solo puedes editar las consultas que registraste.');
    }
    const record = await prisma.clinicalRecord.update({
      where: { id: req.params.id },
      data: payload,
      include: clinicalInclude,
    });
    res.json({ data: record, message: 'Consulta actualizada correctamente.' });
  }),
);

clinicalRouter.delete(
  '/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    const current = await prisma.clinicalRecord.findUnique({ where: { id: req.params.id } });
    if (!current) throw new ApiError(404, 'Consulta no encontrada.');
    if (req.user.role === 'VETERINARIO' && current.veterinarianId !== req.user.id) {
      throw new ApiError(403, 'Solo puedes eliminar las consultas que registraste.');
    }
    await prisma.clinicalRecord.delete({ where: { id: req.params.id } });
    res.status(204).end();
  }),
);

const vaccinationFields = {
  petId: z.string().min(1, 'Selecciona una mascota'),
  veterinarianId: optionalId,
  vaccine: z.string().trim().min(2, 'Indica la vacuna aplicada'),
  appliedAt: requiredDate,
  nextDoseAt: nullableDate,
  lot: optionalString,
  notes: optionalString,
};

const createVaccinationSchema = z.object({
  ...vaccinationFields,
  appliedAt: nullableDate,
});
const updateVaccinationSchema = z.object(vaccinationFields).partial();

const vaccinationInclude = {
  pet: { select: { id: true, name: true, species: true, photoUrl: true } },
  veterinarian: { select: { id: true, name: true } },
};

vaccinationRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const petId = (req.query.petId || '').toString().trim();
    const scope = await vaccinationScopeFor(req.user);
    const vaccinations = await prisma.vaccination.findMany({
      where: { ...(petId ? { petId } : {}), ...scope },
      include: vaccinationInclude,
      orderBy: { appliedAt: 'desc' },
      take: 200,
    });
    res.json({ data: vaccinations });
  }),
);

vaccinationRouter.post(
  '/',
  requireStaff,
  asyncHandler(async (req, res) => {
    const payload = createVaccinationSchema.parse(req.body);
    if (!payload.appliedAt) payload.appliedAt = new Date();
    if (req.user.role === 'VETERINARIO' && !payload.veterinarianId) {
      payload.veterinarianId = req.user.id;
    }

    const pet = await prisma.pet.findUnique({ where: { id: payload.petId } });
    if (!pet) throw new ApiError(404, 'La mascota seleccionada no existe.');

    const vaccination = await prisma.vaccination.create({
      data: payload,
      include: vaccinationInclude,
    });
    res.status(201).json({ data: vaccination, message: 'Vacuna registrada correctamente.' });
  }),
);

vaccinationRouter.patch(
  '/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    const payload = updateVaccinationSchema.parse(req.body);
    const current = await prisma.vaccination.findUnique({ where: { id: req.params.id } });
    if (!current) throw new ApiError(404, 'Vacuna no encontrada.');
    if (req.user.role === 'VETERINARIO' && current.veterinarianId !== req.user.id) {
      throw new ApiError(403, 'Solo puedes editar las vacunas que registraste.');
    }
    const vaccination = await prisma.vaccination.update({
      where: { id: req.params.id },
      data: payload,
      include: vaccinationInclude,
    });
    res.json({ data: vaccination, message: 'Vacuna actualizada correctamente.' });
  }),
);

vaccinationRouter.delete(
  '/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    const current = await prisma.vaccination.findUnique({ where: { id: req.params.id } });
    if (!current) throw new ApiError(404, 'Vacuna no encontrada.');
    if (req.user.role === 'VETERINARIO' && current.veterinarianId !== req.user.id) {
      throw new ApiError(403, 'Solo puedes eliminar las vacunas que registraste.');
    }
    await prisma.vaccination.delete({ where: { id: req.params.id } });
    res.status(204).end();
  }),
);

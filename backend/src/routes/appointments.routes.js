import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { requireAuth, requireStaff } from '../middleware/auth.js';
import { optionalId, optionalString, requiredDate } from '../lib/validate.js';
import { appointmentScopeFor, canAccessAppointment, canAccessPet } from '../lib/scope.js';

const router = Router();
router.use(requireAuth);

const TYPES = ['CONSULTA', 'VACUNACION', 'CIRUGIA', 'ESTETICA', 'OTRO'];
const STATUSES = ['PENDIENTE', 'CONFIRMADA', 'ATENDIDA', 'CANCELADA'];

const appointmentFields = {
  petId: z.string().min(1, 'Selecciona una mascota'),
  veterinarianId: optionalId,
  dateTime: requiredDate,
  type: z.enum(TYPES),
  reason: z.string().trim().min(3, 'Indica el motivo de la cita'),
  status: z.enum(STATUSES),
  notes: optionalString,
};

const createSchema = z.object({
  ...appointmentFields,
  type: appointmentFields.type.default('CONSULTA'),
  status: appointmentFields.status.default('PENDIENTE'),
});

const updateSchema = z.object(appointmentFields).partial();

const include = {
  pet: {
    select: {
      id: true,
      name: true,
      species: true,
      breed: true,
      photoUrl: true,
      owner: { select: { id: true, fullName: true, phone: true } },
    },
  },
  veterinarian: { select: { id: true, name: true, role: true } },
};

function parseRange(value, endOfDay = false) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  if (endOfDay && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    date.setHours(23, 59, 59, 999);
  }
  return date;
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const status = (req.query.status || '').toString().trim();
    const petId = (req.query.petId || '').toString().trim();
    const veterinarianId = (req.query.veterinarianId || '').toString().trim();
    const search = (req.query.search || '').toString().trim();
    const day = (req.query.date || '').toString().trim();
    const from = day ? parseRange(day) : parseRange(req.query.from);
    const to = day ? parseRange(day, true) : parseRange(req.query.to, true);
    const upcoming = req.query.upcoming === 'true';
    const scope = await appointmentScopeFor(req.user);

    const dateFilter =
      from || to
        ? {
            dateTime: {
              ...(from ? { gte: from } : {}),
              ...(to ? { lte: to } : {}),
            },
          }
        : upcoming
          ? { dateTime: { gte: new Date() } }
          : {};

    const appointments = await prisma.appointment.findMany({
      where: {
        ...dateFilter,
        ...(status ? { status } : {}),
        ...(petId ? { petId } : {}),
        ...(veterinarianId ? { veterinarianId } : {}),
        ...(search
          ? {
              OR: [
                { reason: { contains: search } },
                { pet: { name: { contains: search } } },
                { pet: { owner: { fullName: { contains: search } } } },
              ],
            }
          : {}),
        ...(upcoming ? { status: status || { in: ['PENDIENTE', 'CONFIRMADA'] } } : {}),
        ...scope,
      },
      include,
      orderBy: { dateTime: upcoming ? 'asc' : 'desc' },
      take: upcoming ? 50 : 200,
    });

    res.json({ data: appointments });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const allowed = await canAccessAppointment(req.user, req.params.id);
    if (!allowed) throw new ApiError(404, 'Cita no encontrada.');
    const appointment = await prisma.appointment.findUnique({
      where: { id: req.params.id },
      include,
    });
    res.json({ data: appointment });
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const payload = createSchema.parse(req.body);
    const pet = await canAccessPet(req.user, payload.petId);
    if (!pet) throw new ApiError(404, 'La mascota seleccionada no existe.');

    if (req.user.role === 'TUTOR') {
      // El tutor solicita la cita: queda pendiente de confirmación.
      payload.status = 'PENDIENTE';
    } else if (req.user.role === 'VETERINARIO' && !payload.veterinarianId) {
      payload.veterinarianId = req.user.id;
    }

    const appointment = await prisma.appointment.create({ data: payload, include });
    res.status(201).json({
      data: appointment,
      message:
        req.user.role === 'TUTOR'
          ? 'Solicitud de cita enviada. La clínica confirmará el horario.'
          : 'Cita agendada correctamente.',
    });
  }),
);

router.patch(
  '/:id/status',
  asyncHandler(async (req, res) => {
    const { status } = z.object({ status: z.enum(STATUSES) }).parse(req.body);
    const allowed = await canAccessAppointment(req.user, req.params.id);
    if (!allowed) throw new ApiError(404, 'Cita no encontrada.');

    if (req.user.role === 'TUTOR' && status !== 'CANCELADA') {
      throw new ApiError(403, 'Solo puedes cancelar tus propias citas.');
    }

    const appointment = await prisma.appointment.update({
      where: { id: req.params.id },
      data: { status },
      include,
    });
    res.json({ data: appointment, message: 'Estado de la cita actualizado.' });
  }),
);

router.patch(
  '/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    const payload = updateSchema.parse(req.body);
    const allowed = await canAccessAppointment(req.user, req.params.id);
    if (!allowed) throw new ApiError(404, 'Cita no encontrada.');

    if (payload.petId) {
      const pet = await prisma.pet.findUnique({ where: { id: payload.petId } });
      if (!pet) throw new ApiError(404, 'La mascota seleccionada no existe.');
    }

    const appointment = await prisma.appointment.update({
      where: { id: req.params.id },
      data: payload,
      include,
    });
    res.json({ data: appointment, message: 'Cita actualizada correctamente.' });
  }),
);

router.delete(
  '/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    const allowed = await canAccessAppointment(req.user, req.params.id);
    if (!allowed) throw new ApiError(404, 'Cita no encontrada.');
    await prisma.appointment.delete({ where: { id: req.params.id } });
    res.status(204).end();
  }),
);

export default router;

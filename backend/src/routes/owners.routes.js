import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { requireAuth, requireStaff } from '../middleware/auth.js';
import { optionalEmail, optionalString } from '../lib/validate.js';
import { ownerForUser } from '../lib/scope.js';

const router = Router();
router.use(requireAuth);

const ownerFields = {
  fullName: z.string().trim().min(2, 'El nombre del tutor es obligatorio'),
  documentId: optionalString,
  phone: z.string().trim().min(5, 'El teléfono es obligatorio'),
  email: optionalEmail,
  address: optionalString,
  notes: optionalString,
};

const createSchema = z.object(ownerFields);
const updateSchema = z.object(ownerFields).partial();

const petSummary = { id: true, name: true, species: true, status: true, photoUrl: true };

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const search = (req.query.search || '').toString().trim();
    const scope = req.user.role === 'TUTOR' ? { userId: req.user.id } : {};

    const owners = await prisma.owner.findMany({
      where: {
        ...scope,
        ...(search
          ? {
              OR: [
                { fullName: { contains: search } },
                { phone: { contains: search } },
                { email: { contains: search } },
                { documentId: { contains: search } },
              ],
            }
          : {}),
      },
      include: { pets: { select: petSummary, orderBy: { name: 'asc' } } },
      orderBy: { fullName: 'asc' },
    });

    res.json({ data: owners });
  }),
);

router.get(
  '/me',
  asyncHandler(async (req, res) => {
    const owner = await ownerForUser(req.user);
    if (!owner) throw new ApiError(404, 'Tu cuenta no tiene un registro de tutor vinculado.');
    const full = await prisma.owner.findUnique({
      where: { id: owner.id },
      include: {
        pets: {
          include: { _count: { select: { appointments: true, clinicalRecords: true } } },
          orderBy: { name: 'asc' },
        },
      },
    });
    res.json({ data: full });
  }),
);

router.patch(
  '/me',
  asyncHandler(async (req, res) => {
    const payload = updateSchema.parse(req.body);
    const owner = await ownerForUser(req.user);
    if (!owner) throw new ApiError(404, 'Tu cuenta no tiene un registro de tutor vinculado.');
    const updated = await prisma.owner.update({ where: { id: owner.id }, data: payload });
    res.json({ data: updated, message: 'Datos de contacto actualizados.' });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    if (req.user.role === 'TUTOR') {
      const own = await ownerForUser(req.user);
      if (!own || own.id !== req.params.id) throw new ApiError(404, 'Tutor no encontrado.');
    }

    const owner = await prisma.owner.findUnique({
      where: { id: req.params.id },
      include: {
        pets: {
          include: {
            _count: { select: { appointments: true, clinicalRecords: true } },
          },
          orderBy: { name: 'asc' },
        },
      },
    });
    if (!owner) return res.status(404).json({ message: 'Tutor no encontrado.' });
    return res.json({ data: owner });
  }),
);

router.post(
  '/',
  requireStaff,
  asyncHandler(async (req, res) => {
    const payload = createSchema.parse(req.body);
    const owner = await prisma.owner.create({ data: payload });
    res.status(201).json({ data: owner, message: 'Tutor registrado correctamente.' });
  }),
);

router.patch(
  '/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    const payload = updateSchema.parse(req.body);
    const owner = await prisma.owner.update({ where: { id: req.params.id }, data: payload });
    res.json({ data: owner, message: 'Tutor actualizado correctamente.' });
  }),
);

router.delete(
  '/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    await prisma.owner.delete({ where: { id: req.params.id } });
    res.status(204).end();
  }),
);

export default router;

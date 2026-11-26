import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { publicUser } from '../utils/serialize.js';
import { ApiError } from '../utils/ApiError.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { optionalString } from '../lib/validate.js';

const router = Router();
router.use(requireAuth);

const ROLES = ['ADMIN', 'VETERINARIO', 'RECEPCION', 'TUTOR'];

const userFields = {
  name: z.string().trim().min(2, 'El nombre es obligatorio'),
  email: z.string().trim().email('Email inválido'),
  role: z.enum(ROLES),
  phone: optionalString,
};

const createSchema = z.object({
  ...userFields,
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
  role: z.enum(ROLES).default('VETERINARIO'),
});

const updateSchema = z
  .object({
    ...userFields,
    password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres').optional(),
    active: z.boolean().optional(),
  })
  .partial();

// Disponible para todos los usuarios autenticados: alimenta el selector de veterinario
router.get(
  '/staff',
  asyncHandler(async (req, res) => {
    const users = await prisma.user.findMany({
      where: { active: true, role: { in: ['VETERINARIO', 'ADMIN'] } },
      select: { id: true, name: true, role: true, phone: true },
      orderBy: { name: 'asc' },
    });
    res.json({ data: users });
  }),
);

router.use(requireRole('ADMIN'));

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const search = (req.query.search || '').toString().trim();
    const role = (req.query.role || '').toString().trim();

    const users = await prisma.user.findMany({
      where: {
        ...(role ? { role } : {}),
        ...(search
          ? { OR: [{ name: { contains: search } }, { email: { contains: search } }] }
          : {}),
      },
      orderBy: [{ active: 'desc' }, { name: 'asc' }],
    });

    res.json({ data: users.map(publicUser) });
  }),
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const payload = createSchema.parse(req.body);
    const user = await prisma.user.create({
      data: {
        name: payload.name,
        email: payload.email.toLowerCase(),
        role: payload.role,
        phone: payload.phone ?? null,
        passwordHash: await bcrypt.hash(payload.password, 10),
        ...(payload.role === 'TUTOR'
          ? {
              owner: {
                create: {
                  fullName: payload.name,
                  phone: payload.phone || 'Sin teléfono',
                  email: payload.email.toLowerCase(),
                },
              },
            }
          : {}),
      },
      include: { owner: true },
    });
    res.status(201).json({ data: publicUser(user), message: 'Usuario creado correctamente.' });
  }),
);

router.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const payload = updateSchema.parse(req.body);

    if (req.params.id === req.user.id && payload.active === false) {
      throw new ApiError(400, 'No puedes desactivar tu propia cuenta.');
    }
    if (req.params.id === req.user.id && payload.role && payload.role !== 'ADMIN') {
      throw new ApiError(400, 'No puedes cambiar tu propio rol de administrador.');
    }

    const current = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: { owner: true },
    });
    if (!current) throw new ApiError(404, 'Usuario no encontrado.');

    const data = { ...payload };
    if (payload.email) data.email = payload.email.toLowerCase();
    if (payload.password) {
      data.passwordHash = await bcrypt.hash(payload.password, 10);
      delete data.password;
    }
    if (payload.role === 'TUTOR' && !current.owner) {
      data.owner = {
        create: {
          fullName: payload.name || current.name,
          phone: payload.phone || current.phone || 'Sin teléfono',
          email: (payload.email || current.email).toLowerCase(),
        },
      };
    }

    const user = await prisma.user.update({
      where: { id: req.params.id },
      data,
      include: { owner: true },
    });
    res.json({ data: publicUser(user), message: 'Usuario actualizado correctamente.' });
  }),
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    if (req.params.id === req.user.id) {
      throw new ApiError(400, 'No puedes eliminar tu propia cuenta.');
    }
    await prisma.user.delete({ where: { id: req.params.id } });
    res.status(204).end();
  }),
);

export default router;

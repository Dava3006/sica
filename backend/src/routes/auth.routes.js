import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { config } from '../config.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { publicUser } from '../utils/serialize.js';
import { requireAuth } from '../middleware/auth.js';
import { optionalString } from '../lib/validate.js';

const router = Router();

const loginSchema = z.object({
  email: z.string().trim().email('Ingresa un email válido'),
  password: z.string().min(1, 'La contraseña es obligatoria'),
});

// Roles que un visitante puede elegir al crear su propia cuenta.
// ADMIN queda fuera a propósito: solo lo crea el equipo desde /usuarios.
const REGISTER_ROLES = ['TUTOR', 'VETERINARIO', 'RECEPCION'];

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Ingresa tu nombre completo').max(120),
  email: z.string().trim().email('Ingresa un email válido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres').max(100),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  address: z.string().trim().max(200).optional().or(z.literal('')),
  role: z.enum(REGISTER_ROLES, {
    errorMap: () => ({ message: 'Elige uno de los roles disponibles: Tutor, Veterinario o Recepción.' }),
  }),
});

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpires,
  });

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const payload = registerSchema.parse(req.body);
    const email = payload.email.toLowerCase();
    const phone = payload.phone || 'Sin teléfono';

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ApiError(409, 'Ya existe una cuenta con ese correo electrónico.');
    }

    const user = await prisma.user.create({
      data: {
        name: payload.name,
        email,
        phone: payload.phone || null,
        role: payload.role,
        passwordHash: await bcrypt.hash(payload.password, 10),
        ...(payload.role === 'TUTOR'
          ? {
              owner: {
                create: {
                  fullName: payload.name,
                  phone,
                  email,
                  address: payload.address || null,
                },
              },
            }
          : {}),
      },
      include: { owner: true },
    });

    res.status(201).json({
      token: signToken(user),
      user: publicUser(user),
      message: 'Cuenta creada correctamente. ¡Bienvenido a SICA!',
    });
  }),
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { owner: true },
    });

    if (!user || !user.active) {
      throw new ApiError(401, 'Email o contraseña incorrectos.');
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      throw new ApiError(401, 'Email o contraseña incorrectos.');
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  }),
);

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

// --- Perfil de la propia cuenta (self-service) -------------------------
// Completa el ciclo REST sobre /api/auth: GET /me ya existía y aquí se
// agregan PUT /me, PATCH /me y DELETE /me.

const profileFields = {
  name: z.string().trim().min(2, 'Ingresa tu nombre completo').max(120),
  email: z.string().trim().email('Ingresa un email válido'),
  phone: optionalString,
  address: optionalString,
};

// PUT /me reemplaza el perfil completo (nombre y email obligatorios)
const replaceProfileSchema = z.object(profileFields);

// PATCH /me permite cambios parciales y cambio de contraseña
const updateProfileSchema = z
  .object({
    ...profileFields,
    currentPassword: z.string().min(1, 'Ingresa tu contraseña actual'),
    password: z.string().min(6, 'La nueva contraseña debe tener al menos 6 caracteres').max(100),
  })
  .partial()
  .refine((data) => !data.password || Boolean(data.currentPassword), {
    message: 'Para cambiar la contraseña envía también tu contraseña actual.',
    path: ['currentPassword'],
  });

const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Confirma tu contraseña para eliminar la cuenta.'),
});

async function assertEmailAvailable(email, userId) {
  if (!email) return;
  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing && existing.id !== userId) {
    throw new ApiError(409, 'Ya existe una cuenta con ese correo electrónico.');
  }
}

router.put(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const payload = replaceProfileSchema.parse(req.body);
    await assertEmailAvailable(payload.email, req.user.id);

    const email = payload.email.toLowerCase();
    const ownerData = {};
    if (req.user.owner) {
      ownerData.fullName = payload.name;
      ownerData.email = email;
      if (payload.phone) ownerData.phone = payload.phone; // Owner.phone es obligatorio
      if (payload.address !== undefined) ownerData.address = payload.address;
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        name: payload.name,
        email,
        phone: payload.phone ?? null,
        ...(req.user.owner ? { owner: { update: ownerData } } : {}),
      },
      include: { owner: true },
    });

    res.json({ user: publicUser(user), message: 'Perfil actualizado correctamente.' });
  }),
);

router.patch(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const payload = updateProfileSchema.parse(req.body);
    await assertEmailAvailable(payload.email, req.user.id);

    const data = {};
    if (payload.name !== undefined) data.name = payload.name;
    if (payload.email !== undefined) data.email = payload.email.toLowerCase();
    if (payload.phone !== undefined) data.phone = payload.phone;

    if (payload.password) {
      const matches = await bcrypt.compare(payload.currentPassword, req.user.passwordHash);
      if (!matches) throw new ApiError(400, 'La contraseña actual no es correcta.');
      data.passwordHash = await bcrypt.hash(payload.password, 10);
    }

    // Mantiene sincronizada la ficha de tutor con los datos del usuario
    const ownerData = {};
    if (payload.name !== undefined) ownerData.fullName = payload.name;
    if (payload.email !== undefined) ownerData.email = data.email;
    if (payload.phone) ownerData.phone = payload.phone;
    if (payload.address !== undefined) ownerData.address = payload.address;

    if (Object.keys(data).length === 0 && Object.keys(ownerData).length === 0) {
      throw new ApiError(400, 'No enviaste ningún cambio para guardar.');
    }

    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        ...data,
        ...(req.user.owner && Object.keys(ownerData).length
          ? { owner: { update: ownerData } }
          : {}),
      },
      include: { owner: true },
    });

    res.json({ user: publicUser(user), message: 'Perfil actualizado correctamente.' });
  }),
);

router.delete(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const { password } = deleteAccountSchema.parse(req.body ?? {});

    const matches = await bcrypt.compare(password, req.user.passwordHash);
    if (!matches) throw new ApiError(400, 'La contraseña no es correcta.');

    if (req.user.role === 'ADMIN') {
      const otherAdmins = await prisma.user.count({
        where: { role: 'ADMIN', active: true, NOT: { id: req.user.id } },
      });
      if (otherAdmins === 0) {
        throw new ApiError(400, 'No puedes eliminar la última cuenta de administrador.');
      }
    }

    // Baja lógica: conserva historiales, mascotas y citas asociadas.
    // Un ADMIN puede borrar definitivamente desde DELETE /api/users/:id.
    await prisma.user.update({ where: { id: req.user.id }, data: { active: false } });

    res.json({
      message: 'Tu cuenta fue desactivada. Contacta al administrador si deseas reactivarla.',
    });
  }),
);

export default router;

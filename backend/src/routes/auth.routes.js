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

export default router;

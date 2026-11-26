import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { requireAuth, requireStaff } from '../middleware/auth.js';
import { optionalEmail, optionalString } from '../lib/validate.js';

const router = Router();
router.use(requireAuth);

const STATUSES = ['DISPONIBLE', 'EN_PROCESO', 'ADOPTADO'];
const REQUEST_STATUSES = ['PENDIENTE', 'APROBADA', 'RECHAZADA'];

const adoptionFields = {
  petId: z.string().min(1, 'Selecciona una mascota'),
  title: z.string().trim().min(3, 'El título es obligatorio'),
  description: z.string().trim().min(10, 'Describe la mascota y el proceso de adopción'),
  status: z.enum(STATUSES),
};

const createAdoptionSchema = z.object({
  ...adoptionFields,
  status: adoptionFields.status.default('DISPONIBLE'),
});
const updateAdoptionSchema = z.object(adoptionFields).partial();

const requestSchema = z.object({
  applicantName: z.string().trim().min(2, 'El nombre del solicitante es obligatorio'),
  phone: z.string().trim().min(5, 'El teléfono es obligatorio'),
  email: optionalEmail,
  message: optionalString,
});

/** El tutor solo ve las solicitudes que él mismo envió; el personal ve todas. */
function adoptionIncludeFor(user) {
  return {
    pet: {
      include: {
        owner: { select: { id: true, fullName: true, phone: true } },
      },
    },
    requests: {
      ...(user.role === 'TUTOR' ? { where: { applicantUserId: user.id } } : {}),
      include: {
        applicantUser: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    },
  };
}

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const status = (req.query.status || '').toString().trim();
    const search = (req.query.search || '').toString().trim();
    const include = adoptionIncludeFor(req.user);

    const adoptions = await prisma.adoption.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(search
          ? {
              OR: [
                { title: { contains: search } },
                { pet: { name: { contains: search } } },
                { pet: { breed: { contains: search } } },
              ],
            }
          : {}),
      },
      include,
      orderBy: { createdAt: 'desc' },
    });

    const stats = {
      disponibles: adoptions.filter((a) => a.status === 'DISPONIBLE').length,
      enProceso: adoptions.filter((a) => a.status === 'EN_PROCESO').length,
      adoptadas: adoptions.filter((a) => a.status === 'ADOPTADO').length,
      solicitudesPendientes: adoptions.reduce(
        (total, a) => total + a.requests.filter((r) => r.status === 'PENDIENTE').length,
        0,
      ),
    };

    res.json({ data: adoptions, stats });
  }),
);

/** Solicitudes enviadas por el usuario autenticado (pensado para tutores). */
router.get(
  '/mine',
  asyncHandler(async (req, res) => {
    const requests = await prisma.adoptionRequest.findMany({
      where: { applicantUserId: req.user.id },
      include: {
        adoption: {
          include: {
            pet: { select: { id: true, name: true, species: true, breed: true, photoUrl: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ data: requests });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const adoption = await prisma.adoption.findUnique({
      where: { id: req.params.id },
      include: adoptionIncludeFor(req.user),
    });
    if (!adoption) throw new ApiError(404, 'Publicación de adopción no encontrada.');
    res.json({ data: adoption });
  }),
);

router.post(
  '/',
  requireStaff,
  asyncHandler(async (req, res) => {
    const payload = createAdoptionSchema.parse(req.body);

    const pet = await prisma.pet.findUnique({ where: { id: payload.petId } });
    if (!pet) throw new ApiError(404, 'La mascota seleccionada no existe.');

    const existing = await prisma.adoption.findUnique({ where: { petId: payload.petId } });
    if (existing) throw new ApiError(409, 'Esta mascota ya tiene una publicación de adopción.');

    const [adoption] = await prisma.$transaction([
      prisma.adoption.create({ data: payload, include: adoptionIncludeFor(req.user) }),
      prisma.pet.update({
        where: { id: payload.petId },
        data: { status: payload.status === 'ADOPTADO' ? 'ADOPTADO' : 'EN_ADOPCION' },
      }),
    ]);

    res.status(201).json({ data: adoption, message: 'Mascota publicada en adopción.' });
  }),
);

router.patch(
  '/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    const payload = updateAdoptionSchema.parse(req.body);
    const current = await prisma.adoption.findUnique({ where: { id: req.params.id } });
    if (!current) throw new ApiError(404, 'Publicación de adopción no encontrada.');

    const operations = [
      prisma.adoption.update({
        where: { id: req.params.id },
        data: payload,
        include: adoptionIncludeFor(req.user),
      }),
    ];

    if (payload.status) {
      operations.push(
        prisma.pet.update({
          where: { id: current.petId },
          data: { status: payload.status === 'ADOPTADO' ? 'ADOPTADO' : 'EN_ADOPCION' },
        }),
      );
    }

    const [adoption] = await prisma.$transaction(operations);
    res.json({ data: adoption, message: 'Publicación actualizada correctamente.' });
  }),
);

router.delete(
  '/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    const adoption = await prisma.adoption.findUnique({ where: { id: req.params.id } });
    if (!adoption) throw new ApiError(404, 'Publicación de adopción no encontrada.');

    await prisma.$transaction([
      prisma.adoption.delete({ where: { id: req.params.id } }),
      prisma.pet.update({
        where: { id: adoption.petId },
        data: { status: adoption.status === 'ADOPTADO' ? 'ADOPTADO' : 'ACTIVO' },
      }),
    ]);

    res.status(204).end();
  }),
);

// Cualquier usuario autenticado puede enviar una solicitud de adopción
router.post(
  '/:id/requests',
  asyncHandler(async (req, res) => {
    const payload = requestSchema.parse(req.body);
    const adoption = await prisma.adoption.findUnique({ where: { id: req.params.id } });
    if (!adoption) throw new ApiError(404, 'Publicación de adopción no encontrada.');
    if (adoption.status === 'ADOPTADO') {
      throw new ApiError(400, 'Esta mascota ya fue adoptada.');
    }

    if (req.user.role === 'TUTOR') {
      const duplicate = await prisma.adoptionRequest.findFirst({
        where: {
          adoptionId: adoption.id,
          applicantUserId: req.user.id,
          status: { in: ['PENDIENTE', 'APROBADA'] },
        },
      });
      if (duplicate) {
        throw new ApiError(409, 'Ya tienes una solicitud activa para esta mascota.');
      }
    }

    const request = await prisma.adoptionRequest.create({
      data: {
        ...payload,
        adoptionId: adoption.id,
        applicantUserId: req.user.id,
      },
    });

    if (adoption.status === 'DISPONIBLE') {
      await prisma.adoption.update({
        where: { id: adoption.id },
        data: { status: 'EN_PROCESO' },
      });
    }

    res.status(201).json({ data: request, message: 'Solicitud enviada. Te contactaremos pronto.' });
  }),
);

router.patch(
  '/requests/:requestId',
  requireStaff,
  asyncHandler(async (req, res) => {
    const { status } = z.object({ status: z.enum(REQUEST_STATUSES) }).parse(req.body);
    const request = await prisma.adoptionRequest.findUnique({
      where: { id: req.params.requestId },
      include: { adoption: true },
    });
    if (!request) throw new ApiError(404, 'Solicitud no encontrada.');

    if (status === 'APROBADA') {
      await prisma.$transaction([
        prisma.adoptionRequest.update({
          where: { id: request.id },
          data: { status },
        }),
        prisma.adoptionRequest.updateMany({
          where: { adoptionId: request.adoptionId, id: { not: request.id }, status: 'PENDIENTE' },
          data: { status: 'RECHAZADA' },
        }),
        prisma.adoption.update({
          where: { id: request.adoptionId },
          data: { status: 'ADOPTADO' },
        }),
        prisma.pet.update({
          where: { id: request.adoption.petId },
          data: { status: 'ADOPTADO' },
        }),
      ]);

      // Se consulta de nuevo para devolver el estado ya consolidado
      const updated = await prisma.adoptionRequest.findUnique({
        where: { id: request.id },
        include: { adoption: { include: adoptionIncludeFor(req.user) } },
      });
      return res.json({ data: updated, message: 'Solicitud aprobada. ¡Adopción confirmada!' });
    }

    const updated = await prisma.adoptionRequest.update({
      where: { id: request.id },
      data: { status },
    });
    return res.json({ data: updated, message: 'Solicitud actualizada.' });
  }),
);

router.delete(
  '/requests/:requestId',
  requireStaff,
  asyncHandler(async (req, res) => {
    await prisma.adoptionRequest.delete({ where: { id: req.params.requestId } });
    res.status(204).end();
  }),
);

export default router;

import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { requireAuth } from '../middleware/auth.js';
import { optionalId, optionalNumber, optionalString } from '../lib/validate.js';

const router = Router();
router.use(requireAuth);

const CHAT_ROLES = ['TUTOR', 'VETERINARIO'];
const MESSAGE_KINDS = ['TEXTO', 'AUDIO'];
const CALL_STATUSES = ['SOLICITADA', 'ACEPTADA', 'RECHAZADA', 'FINALIZADA', 'PERDIDA'];
const MAX_AUDIO_CHARS = 7_000_000; // ~5 MB en base64
const MAX_TEXT = 4000;

const participantSelect = { id: true, name: true, email: true, phone: true, role: true };

const conversationInclude = {
  tutor: { select: participantSelect },
  vet: { select: participantSelect },
  pet: { select: { id: true, name: true, species: true, photoUrl: true } },
  messages: {
    orderBy: { createdAt: 'desc' },
    take: 1,
    include: { sender: { select: { id: true, name: true, role: true } } },
  },
};

const messageInclude = { sender: { select: { id: true, name: true, role: true } } };

function requireChatRole(user) {
  if (!CHAT_ROLES.includes(user.role)) {
    throw new ApiError(403, 'El chat está disponible para tutores y veterinarios.');
  }
}

async function findOwnConversation(user, id) {
  const conversation = await prisma.conversation.findUnique({
    where: { id },
    include: conversationInclude,
  });
  if (!conversation) return null;
  const isParticipant =
    (user.role === 'TUTOR' && conversation.tutorId === user.id) ||
    (user.role === 'VETERINARIO' && conversation.vetId === user.id);
  return isParticipant ? conversation : null;
}

async function markAsRead(conversationId, userId) {
  await prisma.message.updateMany({
    where: { conversationId, senderId: { not: userId }, readAt: null },
    data: { readAt: new Date() },
  });
}

const conversationSummary = async (conversations, userId) => {
  const ids = conversations.map((conversation) => conversation.id);
  if (ids.length === 0) return [];

  const unread = await prisma.message.groupBy({
    by: ['conversationId'],
    where: { conversationId: { in: ids }, senderId: { not: userId }, readAt: null },
    _count: { _all: true },
  });
  const unreadMap = new Map(unread.map((item) => [item.conversationId, item._count._all]));

  return conversations.map((conversation) => ({
    ...conversation,
    unread: unreadMap.get(conversation.id) || 0,
    lastMessage: conversation.messages[0] || null,
    messages: undefined,
  }));
};

/* ------------------------------------------------------------------ */
/* Bandeja                                                             */
/* ------------------------------------------------------------------ */

router.get(
  '/unread',
  asyncHandler(async (req, res) => {
    requireChatRole(req.user);
    const scope =
      req.user.role === 'TUTOR' ? { tutorId: req.user.id } : { vetId: req.user.id };

    const [total, emergency] = await Promise.all([
      prisma.message.count({
        where: { conversation: { is: scope }, senderId: { not: req.user.id }, readAt: null },
      }),
      prisma.message.count({
        where: {
          conversation: { is: { ...scope, emergency: true } },
          senderId: { not: req.user.id },
          readAt: null,
        },
      }),
    ]);

    res.json({ data: { total, emergency } });
  }),
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    requireChatRole(req.user);
    const emergency = (req.query.emergency || '').toString();
    const scope =
      req.user.role === 'TUTOR' ? { tutorId: req.user.id } : { vetId: req.user.id };

    const conversations = await prisma.conversation.findMany({
      where: {
        ...scope,
        ...(emergency === 'true' ? { emergency: true } : {}),
        ...(emergency === 'false' ? { emergency: false } : {}),
      },
      include: conversationInclude,
      orderBy: [{ lastMessageAt: 'desc' }],
    });

    res.json({ data: await conversationSummary(conversations, req.user.id) });
  }),
);

/* ------------------------------------------------------------------ */
/* Hilo de una conversación                                            */
/* ------------------------------------------------------------------ */

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    requireChatRole(req.user);
    const conversation = await findOwnConversation(req.user, req.params.id);
    if (!conversation) throw new ApiError(404, 'Conversación no encontrada.');

    await markAsRead(conversation.id, req.user.id);

    const messages = await prisma.message.findMany({
      where: { conversationId: conversation.id },
      include: messageInclude,
      orderBy: { createdAt: 'desc' },
      take: 200,
    });

    res.json({
      data: {
        conversation: { ...conversation, messages: undefined },
        messages: messages.reverse(),
      },
    });
  }),
);

/* ------------------------------------------------------------------ */
/* Crear conversación                                                  */
/* ------------------------------------------------------------------ */

const createSchema = z.object({
  vetId: optionalId,
  tutorId: optionalId,
  petId: optionalId,
  subject: optionalString,
  emergency: z.boolean().optional(),
  message: optionalString,
});

router.post(
  '/',
  asyncHandler(async (req, res) => {
    requireChatRole(req.user);
    const payload = createSchema.parse(req.body);
    const emergency = Boolean(payload.emergency);

    let tutorId;
    let vetId;

    if (req.user.role === 'TUTOR') {
      if (!payload.vetId) throw new ApiError(400, 'Selecciona un veterinario.');
      const vet = await prisma.user.findUnique({ where: { id: payload.vetId } });
      if (!vet || !vet.active || vet.role !== 'VETERINARIO') {
        throw new ApiError(404, 'El veterinario seleccionado no está disponible.');
      }
      tutorId = req.user.id;
      vetId = vet.id;
    } else {
      if (!payload.tutorId) throw new ApiError(400, 'Selecciona un tutor.');
      const tutor = await prisma.user.findUnique({ where: { id: payload.tutorId } });
      if (!tutor || tutor.role !== 'TUTOR') {
        throw new ApiError(404, 'El tutor seleccionado no tiene una cuenta activa.');
      }
      tutorId = tutor.id;
      vetId = req.user.id;
    }

    if (payload.petId) {
      const owner = await prisma.owner.findUnique({ where: { userId: tutorId } });
      const pet = await prisma.pet.findUnique({ where: { id: payload.petId } });
      if (!pet) throw new ApiError(404, 'La mascota seleccionada no existe.');
      if (!owner || pet.ownerId !== owner.id) {
        throw new ApiError(400, 'La mascota seleccionada no pertenece a este tutor.');
      }
    }

    const conversation = await prisma.conversation.upsert({
      where: { tutorId_vetId_emergency: { tutorId, vetId, emergency } },
      update: {
        ...(payload.petId ? { petId: payload.petId } : {}),
        ...(payload.subject ? { subject: payload.subject } : {}),
      },
      create: {
        tutorId,
        vetId,
        emergency,
        petId: payload.petId ?? null,
        subject: payload.subject ?? null,
      },
      include: conversationInclude,
    });

    const text = payload.message?.trim();
    if (text) {
      if (text.length > MAX_TEXT) {
        throw new ApiError(400, `El mensaje no puede superar ${MAX_TEXT} caracteres.`);
      }
      await prisma.message.create({
        data: {
          conversationId: conversation.id,
          senderId: req.user.id,
          kind: 'TEXTO',
          body: text,
          emergency,
        },
      });
      await prisma.conversation.update({
        where: { id: conversation.id },
        data: { lastMessageAt: new Date() },
      });
    }

    const fresh = await prisma.conversation.findUnique({
      where: { id: conversation.id },
      include: conversationInclude,
    });

    const [summary] = await conversationSummary([fresh], req.user.id);
    res.status(201).json({ data: summary, message: 'Conversación lista.' });
  }),
);

/* ------------------------------------------------------------------ */
/* Mensajes                                                            */
/* ------------------------------------------------------------------ */

const messageSchema = z.object({
  kind: z.enum(MESSAGE_KINDS).default('TEXTO'),
  body: optionalString,
  audioUrl: optionalString,
  audioDuration: optionalNumber,
});

router.post(
  '/:id/messages',
  asyncHandler(async (req, res) => {
    requireChatRole(req.user);
    const conversation = await findOwnConversation(req.user, req.params.id);
    if (!conversation) throw new ApiError(404, 'Conversación no encontrada.');

    const payload = messageSchema.parse(req.body);
    const body = payload.body?.trim() || null;

    if (payload.kind === 'TEXTO') {
      if (!body) throw new ApiError(400, 'Escribe un mensaje antes de enviarlo.');
      if (body.length > MAX_TEXT) {
        throw new ApiError(400, `El mensaje no puede superar ${MAX_TEXT} caracteres.`);
      }
    }

    if (payload.kind === 'AUDIO') {
      if (!payload.audioUrl?.startsWith('data:audio/')) {
        throw new ApiError(400, 'El audio no tiene un formato válido.');
      }
      if (payload.audioUrl.length > MAX_AUDIO_CHARS) {
        throw new ApiError(400, 'El audio es demasiado grande. Graba uno más corto.');
      }
      if (body && body.length > MAX_TEXT) {
        throw new ApiError(400, `El mensaje no puede superar ${MAX_TEXT} caracteres.`);
      }
    }

    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: req.user.id,
        kind: payload.kind,
        body,
        audioUrl: payload.audioUrl ?? null,
        audioDuration: payload.audioDuration ?? null,
        emergency: conversation.emergency,
      },
      include: messageInclude,
    });

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: message.createdAt },
    });

    res.status(201).json({ data: message, message: 'Mensaje enviado.' });
  }),
);

/* ------------------------------------------------------------------ */
/* Llamadas                                                            */
/* ------------------------------------------------------------------ */

const callSchema = z.object({ reason: optionalString });
const callUpdateSchema = z.object({
  status: z.enum(CALL_STATUSES),
  duration: optionalNumber,
});

router.post(
  '/:id/calls',
  asyncHandler(async (req, res) => {
    requireChatRole(req.user);
    const conversation = await findOwnConversation(req.user, req.params.id);
    if (!conversation) throw new ApiError(404, 'Conversación no encontrada.');

    const { reason } = callSchema.parse(req.body);

    const pending = await prisma.message.findFirst({
      where: {
        conversationId: conversation.id,
        kind: 'LLAMADA',
        callStatus: 'SOLICITADA',
        createdAt: { gte: new Date(Date.now() - 2 * 60 * 1000) },
      },
    });
    if (pending) {
      throw new ApiError(409, 'Ya hay una llamada en curso. Espera unos segundos.');
    }

    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: req.user.id,
        kind: 'LLAMADA',
        body: reason?.trim() || null,
        callStatus: 'SOLICITADA',
        emergency: conversation.emergency,
      },
      include: messageInclude,
    });

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: message.createdAt },
    });

    res.status(201).json({ data: message, message: 'Solicitud de llamada enviada.' });
  }),
);

router.patch(
  '/:id/calls/:messageId',
  asyncHandler(async (req, res) => {
    requireChatRole(req.user);
    const conversation = await findOwnConversation(req.user, req.params.id);
    if (!conversation) throw new ApiError(404, 'Conversación no encontrada.');

    const { status, duration } = callUpdateSchema.parse(req.body);
    const message = await prisma.message.findUnique({ where: { id: req.params.messageId } });
    if (!message || message.conversationId !== conversation.id || message.kind !== 'LLAMADA') {
      throw new ApiError(404, 'Llamada no encontrada.');
    }

    const isCaller = message.senderId === req.user.id;
    if (['ACEPTADA', 'RECHAZADA'].includes(status) && isCaller) {
      throw new ApiError(403, 'Solo la persona que recibe la llamada puede responder.');
    }
    if (['ACEPTADA', 'RECHAZADA'].includes(status) && message.callStatus !== 'SOLICITADA') {
      throw new ApiError(400, 'Esta llamada ya fue respondida.');
    }

    const data = { callStatus: status };
    if (status === 'ACEPTADA') data.callStartedAt = new Date();
    if (status === 'FINALIZADA') {
      const elapsed = message.callStartedAt
        ? Math.round((Date.now() - new Date(message.callStartedAt).getTime()) / 1000)
        : 0;
      data.callDuration = Math.max(0, Math.round(duration ?? elapsed));
    }

    const updated = await prisma.message.update({
      where: { id: message.id },
      data,
      include: messageInclude,
    });

    res.json({
      data: updated,
      message:
        status === 'ACEPTADA'
          ? 'Llamada aceptada.'
          : status === 'RECHAZADA'
            ? 'Llamada rechazada.'
            : 'Llamada finalizada.',
    });
  }),
);

export default router;

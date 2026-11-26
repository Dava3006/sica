import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { requireAuth, requireStaff } from '../middleware/auth.js';
import { optionalDate, optionalNumber, optionalString } from '../lib/validate.js';

const router = Router();
router.use(requireAuth);

const CATEGORIES = ['MEDICAMENTO', 'INSUMO', 'ALIMENTO', 'OTRO'];
const MOVEMENT_TYPES = ['ENTRADA', 'SALIDA', 'AJUSTE'];

const itemFields = {
  name: z.string().trim().min(2, 'El nombre del insumo es obligatorio'),
  category: z.enum(CATEGORIES),
  sku: optionalString,
  unit: optionalString,
  stock: optionalNumber,
  minStock: optionalNumber,
  price: optionalNumber,
  expiryDate: optionalDate,
  supplier: optionalString,
};

const createSchema = z.object({
  ...itemFields,
  category: itemFields.category.default('MEDICAMENTO'),
  unit: z.string().trim().min(1).default('unidad'),
  stock: z.coerce.number().min(0).default(0),
  minStock: z.coerce.number().min(0).default(0),
  price: z.coerce.number().min(0).default(0),
});

const updateSchema = z.object(itemFields).partial();

const movementSchema = z.object({
  type: z.enum(MOVEMENT_TYPES),
  quantity: z.coerce.number().min(0, 'La cantidad no puede ser negativa'),
  reason: optionalString,
});

const isLowStock = (item) => item.stock <= item.minStock;

router.get(
  '/movements',
  asyncHandler(async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 20, 100);
    const movements = await prisma.stockMovement.findMany({
      include: {
        item: { select: { id: true, name: true, unit: true } },
        user: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    res.json({ data: movements });
  }),
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const search = (req.query.search || '').toString().trim();
    const category = (req.query.category || '').toString().trim();
    const onlyLowStock = req.query.lowStock === 'true';

    const allItems = await prisma.inventoryItem.findMany({
      where: {
        ...(category ? { category } : {}),
        ...(search
          ? {
              OR: [
                { name: { contains: search } },
                { sku: { contains: search } },
                { supplier: { contains: search } },
              ],
            }
          : {}),
      },
      include: { _count: { select: { movements: true } } },
      orderBy: { name: 'asc' },
    });

    const data = onlyLowStock ? allItems.filter(isLowStock) : allItems;

    const stats = {
      total: allItems.length,
      lowStock: allItems.filter(isLowStock).length,
      outOfStock: allItems.filter((item) => item.stock <= 0).length,
      inventoryValue: allItems.reduce((total, item) => total + item.stock * item.price, 0),
    };

    res.json({ data, stats });
  }),
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const item = await prisma.inventoryItem.findUnique({
      where: { id: req.params.id },
      include: {
        movements: {
          include: { user: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
          take: 50,
        },
      },
    });
    if (!item) throw new ApiError(404, 'Insumo no encontrado.');
    res.json({ data: item });
  }),
);

router.post(
  '/',
  requireStaff,
  asyncHandler(async (req, res) => {
    const payload = createSchema.parse(req.body);
    const item = await prisma.inventoryItem.create({ data: payload });
    res.status(201).json({ data: item, message: 'Insumo registrado correctamente.' });
  }),
);

router.patch(
  '/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    const payload = updateSchema.parse(req.body);
    const item = await prisma.inventoryItem.update({
      where: { id: req.params.id },
      data: payload,
    });
    res.json({ data: item, message: 'Insumo actualizado correctamente.' });
  }),
);

router.delete(
  '/:id',
  requireStaff,
  asyncHandler(async (req, res) => {
    await prisma.inventoryItem.delete({ where: { id: req.params.id } });
    res.status(204).end();
  }),
);

router.post(
  '/:id/movements',
  requireStaff,
  asyncHandler(async (req, res) => {
    const { type, quantity, reason } = movementSchema.parse(req.body);

    if (type !== 'AJUSTE' && quantity <= 0) {
      throw new ApiError(400, 'La cantidad debe ser mayor a cero.');
    }

    const movement = await prisma.$transaction(async (tx) => {
      const item = await tx.inventoryItem.findUnique({ where: { id: req.params.id } });
      if (!item) throw new ApiError(404, 'Insumo no encontrado.');

      let newStock = item.stock;
      if (type === 'ENTRADA') newStock += quantity;
      if (type === 'SALIDA') newStock -= quantity;
      if (type === 'AJUSTE') newStock = quantity;

      if (newStock < 0) {
        throw new ApiError(
          400,
          `Stock insuficiente. Disponible: ${item.stock} ${item.unit}.`,
        );
      }

      await tx.inventoryItem.update({ where: { id: item.id }, data: { stock: newStock } });
      return tx.stockMovement.create({
        data: { itemId: item.id, type, quantity, reason: reason ?? null, userId: req.user.id },
        include: {
          item: { select: { id: true, name: true, unit: true } },
          user: { select: { id: true, name: true } },
        },
      });
    });

    res.status(201).json({ data: movement, message: 'Movimiento de stock registrado.' });
  }),
);

export default router;

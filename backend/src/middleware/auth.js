import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { prisma } from '../lib/prisma.js';

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'No autenticado. Inicia sesión para continuar.' });
  }

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { owner: true },
    });
    if (!user || !user.active) {
      return res.status(401).json({ message: 'La sesión no es válida o el usuario está inactivo.' });
    }
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'La sesión expiró. Vuelve a iniciar sesión.' });
  }
}

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'No tienes permisos para realizar esta acción.' });
  }
  return next();
};

export const requireStaff = requireRole('ADMIN', 'VETERINARIO', 'RECEPCION');

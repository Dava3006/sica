import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

export function notFound(req, res) {
  res.status(404).json({ message: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: 'Revisa los datos del formulario.',
      errors: err.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      const target = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : 'valor';
      return res.status(409).json({ message: `Ya existe un registro con ese ${target}.` });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ message: 'El registro no existe o ya fue eliminado.' });
    }
    if (err.code === 'P2003') {
      return res.status(400).json({ message: 'El registro relacionado no existe.' });
    }
  }

  if (err.status) {
    return res.status(err.status).json({ message: err.message, errors: err.details });
  }

  console.error(err);
  return res.status(500).json({ message: 'Ocurrió un error interno. Intenta nuevamente.' });
}

import { z } from 'zod';

const emptyToNull = (value) => (value === '' || value === undefined ? null : value);

/** Texto opcional: '' se convierte en null */
export const optionalString = z
  .preprocess(emptyToNull, z.string().trim().nullable())
  .optional();

/** Email opcional con validación */
export const optionalEmail = z
  .preprocess(emptyToNull, z.union([z.null(), z.string().trim().email('Email inválido')]))
  .optional();

/** Fecha obligatoria (acepta ISO o YYYY-MM-DDTHH:mm) */
export const requiredDate = z.coerce.date({
  invalid_type_error: 'Fecha inválida',
  required_error: 'La fecha es obligatoria',
});

/** Fecha opcional: '' o null se convierten en null */
export const nullableDate = z.preprocess(
  emptyToNull,
  z.union([z.null(), z.coerce.date({ invalid_type_error: 'Fecha inválida' })]),
);
export const optionalDate = nullableDate.optional();

/** Número opcional no negativo */
export const optionalNumber = z
  .preprocess(
    emptyToNull,
    z.union([z.null(), z.coerce.number({ invalid_type_error: 'Número inválido' }).min(0, 'Debe ser mayor o igual a 0')]),
  )
  .optional();

/** ID foráneo opcional */
export const optionalId = z
  .preprocess(emptyToNull, z.union([z.null(), z.string().min(1)]))
  .optional();

export const paginationSchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(100),
  offset: z.coerce.number().int().min(0).default(0),
});

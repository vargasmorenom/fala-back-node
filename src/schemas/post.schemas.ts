import { z } from 'zod';

const statusEnum = z.enum(['pendiente', 'en progreso', 'completado']);

export const createPostSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'El título es requerido').trim(),
    description: z.string().trim().optional(),
    status: statusEnum.optional(),
    imageUrl: z.string().url('URL de imagen inválida').optional(),
  }),
});

export const updatePostSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'El título no puede estar vacío').trim().optional(),
    description: z.string().trim().optional(),
    status: statusEnum.optional(),
    imageUrl: z.string().url('URL de imagen inválida').optional(),
  }),
});

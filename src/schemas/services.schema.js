import { z } from "zod";

export const createServiceSchema = z.object({
  name: z
    .string("el nombre es obligatorio")
    .trim()
    .min(1, "El nombre es obligatorio"),
  description: z.string().trim().min(1, "La descripcion es obligatoria"),
  duration: z.number().positive("La duracion debe ser mayor a cero"),
  price: z.number().min(0, "El precio no puede ser negativo"),
  category: z.string().trim().min(1, "La categoria es obligatoria"),
  available: z.boolean(),
});

export const updateServiceSchema = createServiceSchema.partial();

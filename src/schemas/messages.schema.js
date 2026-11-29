import { z } from "zod";

// Validación para crear un mensaje
export const createMessageSchema = z.object({
  booking: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "El booking debe ser un ObjectId válido"),

  content: z.string().trim().min(1, "El contenido del mensaje es obligatorio"),

  sender: z.enum(["client", "staff"]).optional(),
});

// Validación para actualizar un mensaje
export const updateMessageSchema = z.object({
  content: z.string().trim().min(1, "El contenido del mensaje es obligatorio"),
});

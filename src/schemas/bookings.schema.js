import { z } from "zod";

export const createBookingSchema = z.object({
  clientName: z
    .string("El nombre es obligatorio")
    .trim()
    .min(1, "El nombre es obligatorio"),

  clientEmail: z.email("El email no es válido"),

  date: z
    .string("La fecha debe tener formato YYYY-MM-DD")
    .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener formato YYYY-MM-DD"),

  time: z
    .string("La hora debe tener formato HH:MM")
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "La hora debe tener formato HH:MM"),

  status: z.string().optional(),
});

export const addServiceToBookingSchema = z.object({
  bid: z
    .string("El ID de la reserva no es válido")
    .regex(/^[0-9a-fA-F]{24}$/, "El ID de la reserva no es válido"),

  sid: z
    .string("El ID del servicio no es válido")
    .regex(/^[0-9a-fA-F]{24}$/, "El ID del servicio no es válido"),
});

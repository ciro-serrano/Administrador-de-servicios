import { Router } from "express";

import { validate } from "../middleware/validate.middleware.js";

import {
  createMessageSchema,
  updateMessageSchema,
} from "../schemas/messages.schema.js";

import {
  getMessages,
  getMessageById,
  createMessage,
  updateMessage,
  deleteMessage,
} from "../controllers/messages.controller.js";

const router = Router();

// Obtener todos los mensajes y filtrar por booking
router.get("/", getMessages);

// Obtener un mensaje por ID
router.get("/:mid", getMessageById);

// Crear un mensaje
router.post("/", validate(createMessageSchema), createMessage);

// Actualizar un mensaje
router.put("/:mid", validate(updateMessageSchema), updateMessage);

// Eliminar un mensaje
router.delete("/:mid", deleteMessage);

export default router;

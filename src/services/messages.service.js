import messageRepository from "../repositories/messages.repository.js";
import bookingRepository from "../repositories/bookings.repository.js";

class MessagesService {
  // Obtener todos los mensajes o filtrar por reserva
  async getMessages(query = {}) {
    const { booking } = query;

    if (booking !== undefined) {
      if (typeof booking !== "string") {
        const error = new Error("booking debe ser un texto");
        error.status = 400;
        throw error;
      }

      if (!booking.trim()) {
        const error = new Error("booking no puede estar vacío");
        error.status = 400;
        throw error;
      }

      if (!/^[0-9a-fA-F]{24}$/.test(booking)) {
        const error = new Error("booking debe ser un ObjectId válido");
        error.status = 400;
        throw error;
      }
    }

    return await messageRepository.getAll({ booking });
  }

  // Obtener un mensaje por ID
  async getMessageById(id) {
    const message = await messageRepository.getById(id);

    if (!message) {
      const error = new Error("Mensaje no encontrado");
      error.status = 404;
      throw error;
    }

    return message;
  }

  // Crear un mensaje
  async createMessage(data) {
    // Validar el formato del ID de la reserva
    if (!/^[0-9a-fA-F]{24}$/.test(data.booking)) {
      const error = new Error("booking debe ser un ObjectId válido");
      error.status = 400;
      throw error;
    }

    // Verificar que exista la reserva
    const booking = await bookingRepository.getById(data.booking);

    if (!booking) {
      const error = new Error("Reserva no encontrada");
      error.status = 404;
      throw error;
    }

    return await messageRepository.create(data);
  }

  // Actualizar exclusivamente el contenido
  async updateMessage(id, data = {}) {
    const { content } = data;

    const updated = await messageRepository.update(id, { content });

    if (!updated) {
      const error = new Error("Mensaje no encontrado");
      error.status = 404;
      throw error;
    }

    return updated;
  }

  // Eliminar un mensaje
  async deleteMessage(id) {
    const deleted = await messageRepository.delete(id);

    if (!deleted) {
      const error = new Error("Mensaje no encontrado");
      error.status = 404;
      throw error;
    }

    return deleted;
  }
}

const messagesService = new MessagesService();

export default messagesService;

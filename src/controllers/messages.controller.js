import messagesService from "../services/messages.service.js";

// Obtener todos los mensajes
export const getMessages = async (req, res) => {
  const messages = await messagesService.getMessages(req.query);

  return res.status(200).json({
    message: "Mensajes obtenidos con exito",
    payload: messages,
  });
};

// Obtener un mensaje por ID
export const getMessageById = async (req, res) => {
  const message = await messagesService.getMessageById(req.params.mid);

  return res.status(200).json({
    message: "Mensaje obtenido con exito",
    payload: message,
  });
};

// Crear un mensaje
export const createMessage = async (req, res) => {
  const newMessage = await messagesService.createMessage(req.body);

  return res.status(201).json({
    message: "Mensaje creado con exito",
    payload: newMessage,
  });
};

// Actualizar un mensaje
export const updateMessage = async (req, res) => {
  const updated = await messagesService.updateMessage(req.params.mid, req.body);

  return res.status(200).json({
    message: "Mensaje actualizado con exito",
    payload: updated,
  });
};

// Eliminar un mensaje
export const deleteMessage = async (req, res) => {
  const deleted = await messagesService.deleteMessage(req.params.mid);

  return res.status(200).json({
    message: "Mensaje eliminado con exito",
    payload: deleted,
  });
};

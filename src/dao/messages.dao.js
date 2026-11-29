import mongoose from "mongoose";
import { MessageModel } from "../models/message.model.js";

class MessagesDao {
  async getAll(filters = {}) {
    const query = {};

    // Filtrar por reserva
    if (filters.booking) {
      if (!mongoose.isValidObjectId(filters.booking)) {
        return [];
      }

      query.booking = filters.booking;
    }

    return MessageModel.find(query).lean();
  }

  async getById(id) {
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }

    return MessageModel.findById(id).lean();
  }

  async create(data) {
    return (await MessageModel.create(data)).toObject();
  }

  async update(id, data) {
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }

    return MessageModel.findByIdAndUpdate(id, data, {
      returnDocument: "after",
    }).lean();
  }

  async delete(id) {
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }

    return MessageModel.findByIdAndDelete(id).lean();
  }
}

export default MessagesDao;

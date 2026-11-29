import MessagesDao from "../dao/messages.dao.js";

class MessagesRepository {
  constructor() {
    this.dao = new MessagesDao();
  }

  async getAll(filters) {
    return await this.dao.getAll(filters);
  }

  async getById(id) {
    return await this.dao.getById(id);
  }

  async create(data) {
    return await this.dao.create(data);
  }

  async update(id, data) {
    return await this.dao.update(id, data);
  }

  async delete(id) {
    return await this.dao.delete(id);
  }
}

const messageRepository = new MessagesRepository();

export default messageRepository;

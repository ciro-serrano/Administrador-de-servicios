//el SERVICE QUEDA DESACOPLADO DE DONDE VIVEN LOS DATOS

import serviceRepository from "../repositories/services.repository.js";

class ServicesService {
  async getServices(query = {}) {
    const {
      category,
      available,
      page: pageQuery,
      limit: limitQuery,
      sortBy,
      order: orderQuery,
    } = query;

    //category
    if (category !== undefined && typeof category !== "string") {
      const error = new Error("category debe ser un texto");
      error.status = 400;
      throw error;
    }
    //Validamos available y convertimos
    if (available !== undefined) {
      if (available !== "true" && available !== "false") {
        const error = new Error(
          "ERROR: available solamente debe ser true o false",
        );
        error.status = 400;
        throw error;
      }
    }
    const availableBoolean =
      available !== undefined ? available === "true" : undefined;

    //page
    const page = pageQuery === undefined ? 1 : Number(pageQuery);
    if (!Number.isInteger(page) || page <= 0) {
      const error = new Error("page debe ser un entero mayor a 0");
      error.status = 400;
      throw error;
    }
    //limit
    const limit = limitQuery === undefined ? 10 : Number(limitQuery);
    if (!Number.isInteger(limit) || limit <= 0) {
      const error = new Error("limit debe ser un entero mayor a 0");
      error.status = 400;
      throw error;
    }
    if (limit > 100) {
      const error = new Error("limit no puede superar los 100 registros");
      error.status = 400;
      throw error;
    }
    //sortBy
    const camposDeOrdenPermitidos = ["name", "price", "duration", "category"];

    if (sortBy !== undefined && !camposDeOrdenPermitidos.includes(sortBy)) {
      const error = new Error(
        "sortBy debe ser name, price, duration o category",
      );
      error.status = 400;
      throw error;
    }

    //order
    const order = orderQuery === undefined ? "asc" : orderQuery;

    if (order !== "asc" && order !== "desc") {
      const error = new Error("order debe ser asc o desc");
      error.status = 400;
      throw error;
    }

    //repository
    const services = await serviceRepository.getAll(
      { category, available: availableBoolean },
      { page, limit, sortBy, order },
    );

    //metadatos
    const { items, total } = services;

    const totalPages = Math.ceil(total / limit);
    const hasPrevPage = page > 1;
    const hasNextPage = page < totalPages;

    return {
      items,
      total,
      page,
      limit,
      totalPages,
      hasPrevPage,
      hasNextPage,
    };
  }

  async getServiceById(id) {
    const service = await serviceRepository.getById(id);
    if (!service) {
      const error = new Error("no se encontro el servicio seleccionado");
      error.status = 404;
      throw error;
    }
    return service;
  }
  async createService(data) {
    if (typeof data !== "object" || data === null || Array.isArray(data)) {
      const error = new Error(
        "El body debe ser un objeto con los datos del servicio",
      );
      error.status = 400;
      throw error;
    }
    const camposRequeridos = [
      "name",
      "description",
      "duration",
      "price",
      "category",
      "available",
    ];
    const faltantes = camposRequeridos.filter((campo) => {
      return data[campo] === undefined;
    });
    if (faltantes.length > 0) {
      const error = new Error(
        `Faltan campos obligatorios. Faltantes: ${faltantes.join(", ")}`,
      );
      error.status = 400;
      throw error;
    }
    const { _id: _ignorated, id: _ignorado, ...resto } = data;
    return await serviceRepository.create(resto);
  }
  async updateService(id, data = {}) {
    //ignoramos el id del objeto data para no corromper la regla : "no se puede modificar el id"
    const { _id: _ignorated, id: _ignorado, ...resto } = data;

    const updated = await serviceRepository.update(id, resto);
    if (!updated) {
      const error = new Error(
        "ningun servicio coincide con el id seleccionado",
      );
      error.status = 404;
      throw error;
    }
    return updated;
  }
  async deleteService(id) {
    const deleted = await serviceRepository.delete(id);
    if (!deleted) {
      const error = new Error("no se encontro ningun elemento para eliminar");
      error.status = 404;
      throw error;
    }

    return deleted;
  }
}

const servicesService = new ServicesService();
export default servicesService;

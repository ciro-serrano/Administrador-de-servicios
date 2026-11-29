import mongoose from "mongoose";
import { ServiceModel } from "../models/service.model.js";
class ServicesDao {
  async getAll(filters = {}, options = {}) {
    const { page = 1, limit = 10, sortBy, order } = options;
    const query = {};
    //category
    if (filters.category) {
      const escaped = filters.category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.category = new RegExp(`^${escaped}$`, "i");
    }
    //available
    if (filters.available !== undefined) {
      query.available =
        filters.available === "true" || filters.available === true;
    }

    //sort

    const sortOption = {};
    if (sortBy) {
      sortOption[sortBy] = order === "desc" ? -1 : 1;
    }

    //paginacion
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      ServiceModel.find(query).sort(sortOption).skip(skip).limit(limit).lean(),
      ServiceModel.countDocuments(query),
    ]);

    return {
      items,
      total,
    };
  }

  async getById(id) {
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }
    return ServiceModel.findById(id).lean();
  }

  async create(serviceData) {
    return (await ServiceModel.create(serviceData)).toObject();
  }

  async update(id, data) {
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }
    return ServiceModel.findByIdAndUpdate(id, data, {
      returnDocument: "after",
    }).lean();
  }

  async delete(id) {
    if (!mongoose.isValidObjectId(id)) {
      return null;
    }
    return ServiceModel.findByIdAndDelete(id).lean();
  }
}

export default ServicesDao;

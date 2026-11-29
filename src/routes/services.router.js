import { Router } from "express";

import { validate } from "../middleware/validate.middleware.js";

import {
  createServiceSchema,
  updateServiceSchema,
} from "../schemas/services.schema.js";

//import controller
import {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService,
} from "../controllers/services.controller.js";

const router = Router();
//getservices && filtros
router.get("/", getServices);

//getservicesById
router.get("/:sid", getServiceById);

//postservice
router.post("/", validate(createServiceSchema), createService);

//putService
router.put("/:sid", validate(updateServiceSchema), updateService);

//deleteservice
router.delete("/:sid", deleteService);

export default router;

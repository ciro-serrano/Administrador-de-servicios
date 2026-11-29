import { Router } from "express";
import {
  createBooking,
  getBookingById,
  addServiceToBooking,
} from "../controllers/bookings.controller.js";

import { validate } from "../middleware/validate.middleware.js";
import {
  createBookingSchema,
  addServiceToBookingSchema,
} from "../schemas/bookings.schema.js";

const router = Router();

//post booking
router.post("/", validate(createBookingSchema), createBooking);
//getBookingById
router.get("/:bid", getBookingById);
//addServiceToBooking
router.post(
  "/:bid/services/:sid",
  validate(addServiceToBookingSchema, "params"),
  addServiceToBooking,
);

export default router;

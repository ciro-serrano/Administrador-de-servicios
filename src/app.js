import express from "express";
import servicesRouter from "./routes/services.router.js";
import bookingsRouter from "./routes/bookings.router.js";
import viewsRouter from "./routes/views.router.js";
import messagesRouter from "./routes/messages.router.js";
import errorMiddleware from "./middleware/error.middleware.js";
import { engine } from "express-handlebars";
import path from "node:path";
import { fileURLToPath } from "node:url";

//guardamos ruta absoluta de vies
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const viewsPath = path.join(__dirname, "views");

//guardamos ruta absoluta de public
const publicPath = path.join(__dirname, "public");

const app = express();
app.use(express.json());
app.use(express.static(publicPath));
app.use("/api/services", servicesRouter);
app.use("/api/bookings", bookingsRouter);
app.use("/views", viewsRouter);
app.use("/api/messages", messagesRouter);
app.use(errorMiddleware);
//importamos el motor de handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", viewsPath);

export default app;

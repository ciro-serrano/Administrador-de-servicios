import http from "node:http";
import { Server } from "socket.io";

import app from "./app.js";
import envConfig from "./config/env.config.js";
import connectDB from "./config/db.config.js";

const httpServer = http.createServer(app);
const io = new Server(httpServer);
app.set("io", io);

// Conexión y desconexión de Socket.io
io.on("connection", (socket) => {
  console.log(`Cliente conectado: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log(`Cliente desconectado: ${socket.id}`);
  });
});

async function startServer() {
  await connectDB();

  httpServer.listen(envConfig.port, () => {
    console.log(`Servidor corriendo en el puerto ${envConfig.port}`);
  });
}

startServer();

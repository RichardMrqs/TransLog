import app from "./app.js";
import dotenv from "dotenv";
import { createServer } from "http";
import { Server } from "socket.io";
import vehicleRoutes from './routes/vehicleRoutes.js';



dotenv.config();

const PORT = process.env.PORT || 4000;

// Criar servidor HTTP
const server = createServer(app);

// Configurar Socket.IO
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // URL do seu frontend
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Eventos do Socket.IO
io.on("connection", (socket) => {
  console.log("✅ Cliente Socket.IO conectado:", socket.id);

  socket.on("disconnect", () => {
    console.log("❌ Cliente Socket.IO desconectado:", socket.id);
  });

  // Adicione eventos personalizados aqui conforme necessário
  // Exemplo:
  // socket.on('mensagem', (data) => {
  //   console.log('Mensagem recebida:', data);
  //   io.emit('mensagem', data); // Broadcast para todos
  // });
});

// Exportar io para usar em outros arquivos (opcional)
export { io };

// IMPORTANTE: Usar server.listen ao invés de app.listen
server.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`🔌 Socket.IO habilitado em http://localhost:${PORT}`);
});

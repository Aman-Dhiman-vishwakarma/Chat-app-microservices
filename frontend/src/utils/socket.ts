import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

export const initSocket = (userId: string) => {
   if (socket) {
    console.log("⚠️ socket already exists:", socket.id);
    return; // 🔥 new connection mat banao
  }

  socket = io("http://localhost:5002", {
    query: { userId },
  });
};

export const getSocket = () => socket;
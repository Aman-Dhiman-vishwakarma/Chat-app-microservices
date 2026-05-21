"use client"
import { createContext, useContext, useState, useEffect } from "react";
import { getSocket, initSocket } from "@/utils/socket";
import { Socket } from "socket.io-client";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setOnlineUser } from "@/redux/features/chatSlice";

const SocketContext = createContext<Socket | null>(null);

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAppSelector((store) => store.auth);
  const [socket, setSocket] = useState<Socket | null>(null);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!user?._id) return;

    initSocket(user?._id);
    const s = getSocket();
    setSocket(s); // ← ab React track karega!

     s?.on("getOnlineUser", (users: string[]) => {
      dispatch(setOnlineUser(users));
      console.log(users);
    });

    return () => {
      s?.off("getOnlineUser");
      s?.disconnect();
    };
  }, [user?._id]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};
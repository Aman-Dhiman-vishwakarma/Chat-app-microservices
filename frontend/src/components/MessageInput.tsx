"use client";

import { ReactEventHandler, useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";
import axios from "axios";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  sendMessage,
  setMessage,
  setMessageSeen,
  updateMessage,
} from "@/redux/features/messageSlice";
import { getSocket } from "@/utils/socket";
import { setTyping } from "@/redux/features/socketSlice";
import { resetUnseenCount, setMoveToTopChat } from "@/redux/features/chatSlice";
import { useSocket } from "@/providers/SocketWrapper";

interface messInputProps {
  activeChat: string;
}

const MessageInput = ({ activeChat }: messInputProps) => {
  const dispatch = useAppDispatch();
  const [input, setInput] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const { user: loggedInUser } = useAppSelector((store) => store.auth);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const typingRef = useRef(false);
  const socket = useSocket();

  const handleMessageSend = async (e: any) => {
    e.preventDefault();
    typingRef.current = false;
    if (!input.trim() && !imageFile) {
      return;
    }
    const tempId = Date.now().toString();
    //socket work
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }

    socket?.emit("stopTyping", {
      chatId: activeChat,
      userId: loggedInUser?._id,
    });

    try {
      const formData = new FormData();
      formData.append("chatId", activeChat);
      formData.append("clientTempId", tempId);
      if (input) {
        formData.append("text", input);
      }
      if (imageFile) {
        formData.append("image", imageFile);
      }

      const tempMessage = {
        _id: tempId, // temporary id
        chatId: activeChat,
        sender: loggedInUser?._id,
        text: input,
        messageType: "text",
        seen: false,
        createdAt: new Date().toISOString(),
        status: "sending",
      };

      dispatch(setMessage(tempMessage));
      setInput(" ");
      dispatch(sendMessage(formData));

      // dispatch(
      //   updateMessage({
      //     tempId,
      //     realMessage: { ...data.message, status: "sent" },
      //   }),
      // );

      // console.log(data);
    } catch (error: any) {
      console.log(error);
    }
  };

  const handleTyping = (value: string) => {
    if (!activeChat || !socket) {
      return;
    }

    //emit only once
    if (!typingRef.current && value.trim()) {
      socket.emit("typing", {
        chatId: activeChat,
        userId: loggedInUser?._id,
      });

      typingRef.current = true;
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket?.emit("stopTyping", {
        chatId: activeChat,
        userId: loggedInUser?._id,
      });
      typingRef.current = false;
    }, 2000);
  };

  useEffect(() => {
    if (!socket) {
      console.log("❌ socket null");
      return;
    }

    socket?.on("messagesSeen", (data) => {
      console.log(`message seen by ${data}}`);
      if (data.chatId === activeChat ) {
        dispatch(setMessageSeen({...data, loggedInUser}));
      }
    });

    socket?.on("userTyping", (data) => {
      console.log(`receved user typing ${data} with socketId ${socket?.id}`);
      if (data.chatId === activeChat && data.userId !== loggedInUser?._id) {
        dispatch(setTyping(true));
      }
    });
    socket?.on("userStoppedTyping", (data) => {
      console.log(`receved user stopped typing ${data} with socketId ${socket?.id}`);
      if (data.chatId === activeChat && data.userId !== loggedInUser?._id) {
        dispatch(setTyping(false));
      }
    });

    return () => {
      socket?.off("messagesSeen");
      socket?.off("userTyping");
      socket?.off("userStoppedTyping");
    };
  }, [socket, loggedInUser?._id, activeChat]);

  useEffect(() => {
    if (activeChat) {
      dispatch(setTyping(false));
      dispatch(resetUnseenCount({ chatId: activeChat }));
      socket?.emit("joinChat", activeChat);
    }

    return () => {
      socket?.emit("leaveChat", activeChat);
      setInput("");
    };
  }, [activeChat, socket]);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  return (
    <form
      onSubmit={handleMessageSend}
      className="px-5 py-4 border-t border-white/6 bg-[#0f0f13]/60 backdrop-blur-sm shrink-0"
    >
      {imageFile && (
        <div className=" relative w-fit mb-2">
          <img
            src={URL.createObjectURL(imageFile)}
            alt="preview"
            className=" w-24 h-24 object-contain rounded-lg border border-gray-800"
          />{" "}
          <button
            className=" absolute -top-2 -right-2 bg-black rounded-full px-2 py-0.5 cursor-pointer"
            onClick={() => setImageFile(null)}
          >
            x
          </button>
        </div>
      )}
      <div className="flex items-center gap-3 bg-white/5 border border-white/8 rounded-2xl px-4 py-2.5 focus-within:border-violet-500/40 transition-all">
        <label className="text-white/30 hover:text-white/55 hover:bg-gray-800 p-1 rounded transition-colors cursor-pointer shrink-0">
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
          </svg>
          <input
            type="file"
            className=" hidden"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file && file.type.startsWith("image/")) {
                setImageFile(file);
              }
            }}
          />
        </label>

        <input
          type="text"
          placeholder={imageFile ? "Add a Caption..." : "Type a message..."}
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            handleTyping(e.target.value);
          }}
          // onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          className="flex-1 bg-transparent text-[13.5px] text-white/80 placeholder-white/25 focus:outline-none"
        />

        <div className="flex items-center gap-1">
          <button
            type="submit"
            onClick={() => {
              console.log("send");
            }}
            disabled={!input.trim()}
            className="w-8 h-8 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center transition-all shadow-md shadow-violet-900/40 ml-1"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
            >
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </form>
  );
};

export default MessageInput;

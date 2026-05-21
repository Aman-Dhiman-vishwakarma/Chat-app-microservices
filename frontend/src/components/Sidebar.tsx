"use client";
import { useSocket } from "@/providers/SocketWrapper";
import { logoutUser } from "@/redux/features/authSlice";
import { Bell, BellOff } from "lucide-react";
import {
  createChat,
  getChats,
  setMoveToTopChat,
} from "@/redux/features/chatSlice";
import {
  getMessage,
  setMessage,
  updateMessage,
} from "@/redux/features/messageSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { getColor } from "@/utils/avtarColor";
import { getSocket } from "@/utils/socket";
import { CornerDownRight, CornerUpLeft, LogOutIcon } from "lucide-react";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import {
  disableAudio,
  initAudio,
  playNotification,
  unlockAudio,
} from "@/utils/audio";

type SidebarProps = {
  sidebarOpen: boolean;
  showUser: boolean;
  activeChat: any;
  setShowUser: React.Dispatch<React.SetStateAction<boolean>>;
  setActiveChat: React.Dispatch<React.SetStateAction<any>>;
};

const Sidebar = ({
  sidebarOpen,
  showUser,
  setShowUser,
  activeChat,
  setActiveChat,
}: SidebarProps) => {
  const dispatch = useAppDispatch();
  const { user: loggedInUser, loading: userLoading } = useAppSelector(
    (store) => store.auth,
  );
  const { users } = useAppSelector((store) => store.users);
  const { chats, onlineUsers } = useAppSelector((store) => store.chat);
  const [search, setSearch] = useState<any>("");
  const socket = useSocket();
  const [soundEnabled, setSoundEnabled] = useState(false);
 
  useEffect(() => {
    if (activeChat) {
      dispatch(getMessage(activeChat));
    }
    initAudio();
  }, [activeChat]);

  useEffect(() => {
    if (!socket) {
      console.log("socket null");
      return;
    }

    // Pehle purana listener hata do (agar tha)
    socket.off("newMessage");

    const handleNewMessage = (message: any) => {
      const isOwnMessage = message.sender === loggedInUser?._id;
      console.log("newMessage received in Sidebar", message);

      if (activeChat === message?.chatId) {
        if (message.clientTempId && isOwnMessage) {
          dispatch(
            updateMessage({
              tempId: message.clientTempId,
              realMessage: { ...message, status: "sent" },
            }),
          );
        } else {
          dispatch(setMessage(message));
        }
        dispatch(
          setMoveToTopChat({
            chatId: activeChat,
            newMessage: message,
            updateUnseenCount: false,
            loggedInUser,
          }),
        );
      } else {
        // Dusre chat ka message aaya - sirf unseen count badhao
        if (!isOwnMessage) {
          playNotification(); // yahi important line
        }
        dispatch(
          setMoveToTopChat({
            chatId: message.chatId,
            newMessage: message,
            updateUnseenCount: true,
            loggedInUser,
          }),
        );
      }
    };

    socket.on("newMessage", handleNewMessage);

    return () => {
      socket.off("newMessage", handleNewMessage); // specific handler remove karo
    };
  }, [socket, activeChat, loggedInUser?._id]);

  const createChats = async (otherUserId: any) => {
    await dispatch(createChat(otherUserId));
    setShowUser(false);
    dispatch(getChats());
  };

  const handleSoundToggle = () => {
    if (!soundEnabled) {
      unlockAudio();
      setSoundEnabled(true);
    } else {
      disableAudio(); // ← actual band
      setSoundEnabled(false);
    }
  };

  return (
    <aside
      className={`
          flex flex-col shrink-0 bg-[#16161d] border-r border-white/6
          transition-all duration-200 ease-in-out
          ${sidebarOpen ? "w-72 lg:w-80" : "w-0 overflow-hidden"}
        `}
    >
      {/* Sidebar Header */}
      <div className="flex items-center justify-between px-5 pt-6 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-linear-to-br from-orange-500 to-red-600 flex items-center justify-center text-xs font-bold shadow-lg shadow-violet-900/40">
            C
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-white/90">
            Chat App
          </span>
        </div>
        <div className="flex gap-4">
          <button className={`cursor-pointer ${soundEnabled ? "text-green-600" : ""}`} onClick={handleSoundToggle}>
            {soundEnabled ? <Bell size={20} /> : <BellOff size={20} />}
          </button>
          <button
            className={`w-7 h-7 text-2xl rounded-lg flex items-center justify-center text-white ${showUser ? "bg-red-500 hover:bg-red-400" : "bg-green-500 hover:bg-green-400"} hover:text-white/70 transition-all cursor-pointer`}
            onClick={() => setShowUser((prev) => !prev)}
          >
            {showUser ? "x" : "+"}
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-4 pb-4">
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/[0.07] rounded-xl pl-8 pr-3 py-2 text-[13px] text-white/70 placeholder-white/25 focus:outline-none focus:border-violet-500/50 focus:bg-white/[0.07] transition-all"
          />
        </div>
      </div>

      {/* Chat Label */}
      <p className="px-5 text-[11px] font-semibold tracking-widest text-white/25 uppercase mb-2">
        {showUser ? "Users" : "Messages"}
      </p>

      {/* Chat List */}
      {showUser ? (
        <div className="flex-1 overflow-y-auto px-2 space-y-0.5 scrollbar-thin">
          {users
            ?.filter(
              (c: any) =>
                c._id !== loggedInUser._id &&
                c.name.toLowerCase().includes(search.toLowerCase()),
            )
            .map((user: any) => (
              <button
                key={user._id}
                onClick={() => createChats(user._id)}
                className={`
                w-full flex items-center gap-3 px-3 py-2.5 cursor-pointer rounded-xl text-left transition-all group
                ${
                  activeChat?._id === user._id
                    ? "bg-white/9 shadow-sm"
                    : "hover:bg-white/5"
                }
              `}
              >
                {/* Avatar */}
                <div className="relative w-10 h-10 rounded-2xl flex items-center justify-center text-xl border font-bold shrink-0 shadow-md">
                  {user?.name[0].toUpperCase()}
                  {onlineUsers.includes(user?._id) && (
                    <span className=" absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-green-600" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span
                      className={`text-[18px] font-medium truncate ${activeChat?._id === user.id ? "text-white" : "text-white/75"}`}
                    >
                      {user.name}
                    </span>
                  </div>
                </div>
              </button>
            ))}
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto px-2 space-y-0.5 scrollbar-thin">
          {chats?.chat?.map((chat: any) => (
            <button
              key={chat?.chat._id}
              onClick={() => setActiveChat(chat?.chat?._id)}
              className={`
                w-full flex items-center gap-3 px-3 py-2.5 cursor-pointer rounded-xl hover:bg-neutral-800 text-left transition-all group
                ${activeChat === chat?.chat._id ? "bg-neutral-800" : ""}
              `}
            >
              {/* Avatar */}
              <div className="relative w-10 h-10 shrink-0">
                {/* Avatar */}
                <div
                  className={`w-full h-full rounded-2xl flex items-center justify-center text-xl font-semibold ${getColor(chat?.user?.name).text} shadow-sm ring-1 ring-gray-500 ${getColor(chat?.user?.name).bg}`}
                >
                  {chat?.user?.name?.charAt(0).toUpperCase()}
                </div>

                {/* Online Indicator */}
                {onlineUsers.includes(chat?.user?._id) && (
                  <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-transparent"></span>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 flex justify-between items-center min-w-0">
                <div className="flex flex-col mb-0.5">
                  <span
                    className={`text-[13px] font-medium truncate ${activeChat?._id === chat._id ? "text-white" : "text-white/75"}`}
                  >
                    {chat?.user?.name}
                  </span>
                  {/* <span className="text-[11px] text-white/25 shrink-0 ml-2">
                   we could add the time hear
                  </span> */}
                   <div className="flex">
                  <span className="flex gap-1 items-center text-[12px] text-white/35 line-clamp-1">
                    {chat?.chat?.latestMessage?.sender &&
                      (chat?.chat?.latestMessage?.sender ===
                      loggedInUser?._id ? (
                        <CornerUpLeft size={13} className="text-blue-500" />
                      ) : (
                        <CornerDownRight size={13} className="text-green-500" />
                      ))}

                    {chat?.chat?.latestMessage?.text}
                  </span>
                </div>
                </div>
               
                {chat?.chat?.unseenCount > 0 && (
                    <span className="shrink-0 ml-2 w-5 h-5 rounded-full bg-violet-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {chat?.chat?.unseenCount}
                    </span>
                  )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Bottom Profile */}
      <div className="border-t p-2 pr-4 border-white/6 flex items-center justify-between">
        <Link
          href={"/profile"}
          className="flex gap-4 px-4 py-2  cursor-pointer hover:bg-neutral-800 rounded"
        >
          <div className="w-9 h-9 rounded-full bg-linear-to-br from-rose-400 to-orange-400 flex items-center justify-center text-[15px] font-bold">
            {loggedInUser?.name[0].toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-medium text-white/80 truncate">
              {loggedInUser?.name.toUpperCase()}
            </p>
            <p className="text-[11px] text-white/30 truncate">
              {loggedInUser?.email}
            </p>
          </div>
        </Link>
        <div className="">
          <button
            className="p-1.5 bg-red-400 text-white font-semibold border border-red-500 rounded-2xl cursor-pointer"
            onClick={() => dispatch(logoutUser())}
          >
            <LogOutIcon size={"20px"} />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

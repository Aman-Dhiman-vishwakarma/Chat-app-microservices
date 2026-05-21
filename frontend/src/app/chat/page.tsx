"use client";
import Loading from "@/components/Loading";
import MessageInput from "@/components/MessageInput";
import Sidebar from "@/components/Sidebar";
import { getMessage } from "@/redux/features/messageSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import moment from "moment";
import { Check, CheckCheck } from "lucide-react";

const ChatPage = () => {
  const dispatch = useAppDispatch();
  const {
    user: loggedInUser,
    isAuth,
    loading: userLoading,
  } = useAppSelector((store) => store.auth);
  const { istyping } = useAppSelector((store) => store.socket);
  const { chats, onlineUsers } = useAppSelector((store) => store.chat);
  const {
    messages,
    loading: messagesLoading,
    msgSendLoading,
  } = useAppSelector((store) => store.message);
  const router = useRouter();
  const [activeChat, setActiveChat] = useState<any>(null);
  // const [messages, setMessages] = useState<any>(INITIAL_MESSAGES);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [showUser, setShowUser] = useState<boolean>(false);
  const bottomRef = useRef<any>(null);

  // const filteredChats = CHATS.filter((c) =>
  //   c.name.toLowerCase().includes(search.toLowerCase()),
  // );

  console.log(onlineUsers);

  const uniqueMessages = useMemo(() => {
    if (!messages) return [];
    const seen = new Set();
    return messages?.messages?.filter((msg: any) => {
      if (seen.has(msg._id)) {
        return false;
      } else {
        seen.add(msg._id);
        return true;
      }
    });
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!isAuth && !userLoading) {
      router.push("/login");
    }
  }, [isAuth, router, userLoading]);


  if (userLoading) {
    return <Loading />;
  }

  return (
    <div className="flex h-screen bg-[#0f0f13] text-white font-sans overflow-hidden">
      {/* ── Sidebar ── */}

      <Sidebar
        activeChat={activeChat}
        setActiveChat={setActiveChat}
        sidebarOpen={sidebarOpen}
        showUser={showUser}
        setShowUser={setShowUser}
      />

      {/* ── Main Chat Area ── */}
      {activeChat ? (
        messagesLoading ? (
          <main className="flex-1 flex flex-col min-w-0">
            <Loading />
          </main>
        ) : (
          <main className="flex-1 flex flex-col min-w-0">
            {/* Chat Header */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-white/6 bg-[#0f0f13]/80 backdrop-blur-sm shrink-0">
              <button
                onClick={() => setSidebarOpen((v) => !v)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white/40 hover:text-white/70 hover:bg-white/6 transition-all shrink-0 cursor-pointer"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>

              <div className="w-9 h-9 rounded-2xl border flex items-center justify-center text-[20px] font-bold shrink-0">
                {messages?.user?.name[0].toUpperCase()}
              </div>

              <div className="flex-1 min-w-0">
                <h2 className="text-[15px] font-semibold text-white/90 truncate">
                  {messages?.user.name}
                </h2>
                {istyping ? (
                  <div className="flex items-end gap-1 text-[12px] text-green-500">
                    <span className=" font-medium">typing</span>
                    <div className="flex gap-1 mb-0.5">
                      <span className="w-1 h-1 bg-green-500 rounded-full animate-bounce [animation-delay:0ms]"></span>
                      <span className="w-1 h-1 bg-green-500 rounded-full animate-bounce [animation-delay:150ms]"></span>
                      <span className="w-1 h-1 bg-green-500 rounded-full animate-bounce [animation-delay:300ms]"></span>
                    </div>
                  </div>
                ) : (
                  <p className="text-[12px] text-white/35">
                    {onlineUsers?.includes(messages?.user?._id) && (
                      <span className="text-green-600 font-medium">Online</span>
                    )}
                  </p>
                )}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
              {uniqueMessages?.map((msg: any) => (
                <div
                  key={msg?._id}
                  className={`flex items-end gap-2.5 ${msg.sender === loggedInUser?._id ? "flex-row-reverse" : ""}`}
                >
                  {msg.sender !== loggedInUser?._id && (
                    <div className="w-7 h-7 rounded-xl border flex items-center justify-center text-[12px] font-semibold shrink-0 mb-0.5">
                      {messages?.user.name[0].toUpperCase()}
                    </div>
                  )}
                  <div
                    className={`flex flex-col max-w-[65%] ${msg.sender == loggedInUser?._id ? "items-end" : "items-start"}`}
                  >
                    <div className="flex gap-0.5">
                      {msg.sender == loggedInUser?._id && (
                        <p className="flex justify-center items-end">
                          {msg.status === "sending" && <Check size={16} />}

                          {msg.status === "sent" && !msg.seen && (
                            <CheckCheck size={16} />
                          )}

                          {msg.seen && (
                            <CheckCheck size={16} className="text-blue-500" />
                          )}
                        </p>
                      )}
                      <div
                        className={`
                    px-4 py-1 rounded-lg text-[13.5px] leading-relaxed
                    ${
                      msg.sender === loggedInUser?._id
                        ? "bg-violet-600 text-white rounded-br-none shadow-lg shadow-violet-900/30"
                        : "bg-white/[0.07] text-white/85 rounded-bl-none border border-white/6"
                    }
                  `}
                      >
                        {msg.text}
                      </div>
                    </div>

                    <span className="text-[11px] text-white/25 px-1">
                      {moment(msg.createdAt).format("DD MMM YYYY, hh:mm A")}
                    </span>
                  </div>
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Input Bar */}
            <MessageInput activeChat={activeChat} />
          </main>
        )
      ) : (
        <main className="flex-1 flex flex-col min-w-0 justify-center items-center text-wrap text-2xl lg:text-5xl font-semibold">
          Chat with Some User
        </main>
      )}
    </div>
  );
};

export default ChatPage;

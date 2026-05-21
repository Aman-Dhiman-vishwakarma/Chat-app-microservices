import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import Cookies from "js-cookie";

export const getChats = createAsyncThunk("getChats", async () => {
  try {
    const token = Cookies.get("token");
    const res = await axios.get("http://localhost:5002/api/v1/get/all", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return res.data;
  } catch (error: any) {
    throw error.response?.data || "Error fetching user";
  }
});

export const createChat = createAsyncThunk(
  "createChat",
  async (otherUserId) => {
    try {
      const token = Cookies.get("token");
      const res = await axios.post(
        "http://localhost:5002/api/v1/chat/new",
        {
          otherUserId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      return res.data;
    } catch (error: any) {
      throw error.response?.data || "Failed to start Chat";
    }
  },
);

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    chats: null as any,
    onlineUsers: [] as string[],
    loading: true,
    error: null as string | null,
  },
  reducers: {
    setOnlineUser: (state, action) => {
      state.onlineUsers = action.payload;
    },
    setMoveToTopChat: (state, action) => {
      const { chatId, newMessage, updateUnseenCount = true, loggedInUser } =
        action.payload;

      if (!state.chats?.chat) return;

      const chatIndex = state.chats?.chat.findIndex(
        (chat: any) => chat.chat._id === chatId,
      );
      if (chatIndex !== -1) {
        const [moveChat] = state.chats.chat.splice(chatIndex, 1);
        const updatedChat = {
          ...moveChat,
          chat: {
            ...moveChat.chat,
            latestMessage: {
              text: newMessage.text,
              sender: newMessage.sender,
            },
            updatedAt: new Date().toString(),
            unseenCount:
              updateUnseenCount && newMessage.sender !== loggedInUser?._id
                ? (moveChat.chat.unseenCount || 0) + 1
                : moveChat.chat.unseenCount || 0,
          },
        };

        state.chats.chat.unshift(updatedChat);
      }
    },
    resetUnseenCount: (state, action) => {
      const { chatId } = action.payload;

      if (!state.chats?.chat) return;

      const index = state.chats.chat.findIndex(
        (c: any) => c.chat._id === chatId,
      );

      if (index !== -1) {
        state.chats.chat[index].chat.unseenCount = 0;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getChats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getChats.fulfilled, (state, action) => {
        state.loading = false;
        state.chats = action.payload;
      })
      .addCase(getChats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed";
      })
      .addCase(createChat.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createChat.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed";
      });
  },
});

export const { setOnlineUser, setMoveToTopChat, resetUnseenCount } = chatSlice.actions;
export default chatSlice.reducer;

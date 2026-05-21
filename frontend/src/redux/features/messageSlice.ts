import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import Cookies from "js-cookie";

export const getMessage = createAsyncThunk("getMessage", async (chatId) => {
  try {
    const token = Cookies.get("token");
    const res = await axios.get(
      "http://localhost:5002/api/v1/message/" + chatId,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );

    return res.data;
  } catch (error: any) {
    throw error.response?.data || "Error fetching user";
  }
});

export const sendMessage = createAsyncThunk<any, FormData>(
  "sendMessage",
  async (formData) => {
    try {
      const token = Cookies.get("token");
      const res = await axios.post(
        "http://localhost:5002/api/v1/message",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      return res.data;
    } catch (error: any) {
      throw error.response?.data || "Error fetching user";
    }
  },
);

const messageSlice = createSlice({
  name: "message",
  initialState: {
    messages: null as any,
    loading: true,
    msgSendLoading: true,
    error: null as string | null,
  },
  reducers: {
    setMessage: (state, action) => {
      state.messages.messages.push(action.payload);
      console.log(action.payload);
    },
    updateMessage: (state, action) => {
      const { tempId, realMessage } = action.payload;
      const index = state.messages.messages.findIndex(
        (msg: any) => msg._id === tempId,
      );
      if (index !== -1) {
        state.messages.messages[index] = realMessage;
      }
    },
    setMessageSeen: (state, action) => {
      const { chatId, messagesIds, loggedInUser } = action.payload;
      console.log(action.payload)
      state.messages.messages.forEach((msg: any) => {
        if (msg.sender === loggedInUser?._id && messagesIds?.includes(msg._id)) {
          msg.seen = true;
          msg.seenAt = new Date().toString();
        }
      });
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getMessage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMessage.fulfilled, (state, action) => {
        state.loading = false;
        const formatedMessages = (action.payload?.messages || []).map(
          (msg: any) => ({
            ...msg,
            status: "sent",
          }),
        );
        state.messages = {
          messages: formatedMessages,
          user: action.payload?.user || null,
        };
      })
      .addCase(getMessage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed";
      })
      .addCase(sendMessage.pending, (state) => {
        state.msgSendLoading = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.msgSendLoading = true;
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.msgSendLoading = false;
        state.error = action.error.message || "Failed";
      });
  },
});

export const { setMessage, updateMessage, setMessageSeen } =
  messageSlice.actions;
export default messageSlice.reducer;

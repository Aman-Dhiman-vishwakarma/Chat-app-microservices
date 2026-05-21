import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import Cookies from "js-cookie";

export const getUsers = createAsyncThunk("getUsers", async () => {
  try {
    const token = Cookies.get("token");
    const res = await axios.get("http://localhost:5000/api/v1/user/all", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return res.data;
  } catch (error: any) {
    throw error.response?.data || "Error fetching user";
  }
});

const usersSlice = createSlice({
  name: "users",
  initialState: {
    users: null as any,
    loading: true,
    error: null as string | null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(getUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed";
      });
  },
});

// export const {} = chatSlice.actions;
export default usersSlice.reducer;
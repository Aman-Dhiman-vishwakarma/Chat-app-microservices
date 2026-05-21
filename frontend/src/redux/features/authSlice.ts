import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import { error } from "console";
import Cookies from "js-cookie";
import toast from "react-hot-toast";

export const getMe = createAsyncThunk("auth/getMe", async () => {
  try {
    const token = Cookies.get("token");
    const res = await axios.get("http://localhost:5000/api/v1/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return res.data;
  } catch (error: any) {
    throw error.response?.data || "Error fetching user";
  }
});

export const updateName = createAsyncThunk(
  "user/updateName",
  async (name: string, { rejectWithValue }) => {
    try {
      const token = Cookies.get("token");
      const res = await axios.post(
        "http://localhost:5000/api/v1/update/user",
        { name },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      return res.data; // updated user
    } catch (err: any) {
      return rejectWithValue(err.response.data);
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null as any,
    isAuth: false,
    loading: true,
    error: null as string | null,
  },
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuth = true;
    },
    logoutUser: (state) => {
      Cookies.remove("token");
      state.user = null;
      state.isAuth = false;
      toast.success("User Logged Out");
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getMe.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getMe.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuth = true;
      })
      .addCase(getMe.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Failed";
      })
      .addCase(updateName.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateName.fulfilled, (state, action) => {
        state.loading = false;
        toast.success(action.payload.message);
        Cookies.set("token", action.payload.token, {
          expires: 15,
          secure: false,
          path: "/",
        });
        state.user = action.payload.user;
      })
      .addCase(updateName.rejected, (state) => {
        state.loading = false;
        toast.error("Somthing Went Wrong")
      });
  },
});

export const { setUser, logoutUser } = authSlice.actions;
export default authSlice.reducer;

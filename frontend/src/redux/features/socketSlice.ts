import { createSlice } from "@reduxjs/toolkit";

const socketSlice = createSlice({
  name: "socket",
  initialState: {
    istyping: false as boolean,
  },
  reducers: {
    setTyping: (state, action) => {
      state.istyping = action.payload;
    },
  },
});

export const { setTyping } = socketSlice.actions;
export default socketSlice.reducer;
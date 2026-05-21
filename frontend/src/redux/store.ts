import { configureStore } from "@reduxjs/toolkit"
import authReducer from "./features/authSlice"
import chatReducer from "./features/chatSlice"
import usersReducer from "./features/usersSlice"
import messageReducer from "./features/messageSlice"
import socketReducer from "./features/socketSlice"


export const store = configureStore({
  reducer: {
    auth:authReducer,
    chat:chatReducer,
    users:usersReducer,
    message:messageReducer,
    socket:socketReducer,
  },
})

// types for TS (important)
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
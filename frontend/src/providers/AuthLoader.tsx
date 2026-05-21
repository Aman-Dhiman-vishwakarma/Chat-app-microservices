"use client";

import { useEffect } from "react";
import { getMe } from "../redux/features/authSlice";
import { useAppDispatch } from "@/redux/hooks";
import { getChats } from "@/redux/features/chatSlice";
import { getUsers } from "@/redux/features/usersSlice";

export default function AuthLoader({
  children,
}: {
  children: React.ReactNode;
}) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(getMe());
    dispatch(getChats());
    dispatch(getUsers());
  }, [dispatch]);

  return children;
}

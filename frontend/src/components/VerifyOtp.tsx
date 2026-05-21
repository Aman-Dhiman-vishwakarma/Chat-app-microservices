"use client";

import axios from "axios";
import { redirect, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Cookies from "js-cookie";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setUser } from "@/redux/features/authSlice";
import Loading from "./Loading";
import toast from "react-hot-toast";
import { getChats } from "@/redux/features/chatSlice";
import { getUsers } from "@/redux/features/usersSlice";

const VerifyOtp = () => {
  const {user, isAuth, loading:userLoading} = useAppSelector((store)=>store.auth);
  const dispatch = useAppDispatch();  
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(60);
  const [error, setError] = useState<any>();
  const [resedloading, setResendLoading] = useState(false);
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);
  const router = useRouter();
  const searchParams = useSearchParams();

  const email: string = searchParams.get("email") || "";

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [timer]);

  // Handle change
  const handleChange = (value: string, index: number) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Move to next input
    if (value && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  // Handle backspace
  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  // Handle paste
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();

    const pasteData = e.clipboardData.getData("text").slice(0, 6);

    if (!/^\d+$/.test(pasteData)) return;

    const newOtp = pasteData.split("");
    const updatedOtp = [...otp];

    for (let i = 0; i < 6; i++) {
      updatedOtp[i] = newOtp[i] || "";
    }

    setOtp(updatedOtp);

    // Focus last filled input
    const lastIndex = newOtp.length - 1;
    inputsRef.current[lastIndex]?.focus();
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    const finalOtp = otp.join("");
    if (finalOtp.length !== 6) {
      setError("Please Enter All 6 Digits");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const { data } = await axios.post(`http://localhost:5000/api/v1/verify`, {
        email,
        otp: finalOtp,
      });

      toast.success(data.message);
      Cookies.set("token", data.token, {
        expires: 15,
        secure: false,
        path: "/",
      });
      setOtp(Array(6).fill(""));
      inputsRef.current[0]?.focus();
      dispatch(setUser(data.user));
      dispatch(getChats());
      dispatch(getUsers());
    } catch (error: any) {
      setError(error.response.data.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setResendLoading(true);
    setError("");
    try {
      const { data } = await axios.post(`http://localhost:5000/api/v1/login`, {
        email,
      });
      toast.success(data.message);
      setTimer(60);
    } catch (error: any) {
      setError(error.response.data.message);
    } finally {
      setResendLoading(false);
    }
  };


  if (userLoading) return <Loading/>

  if (isAuth) redirect("/chat")

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gray-100">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg w-full max-w-md text-center"
      >
        <h1 className="text-xl sm:text-2xl font-bold mb-4">
          Enter Verification Code
        </h1>

        <p className="text-gray-500 text-sm mb-6">
          Please enter the 6-digit OTP sent to your email
        </p>

        {/* OTP Boxes */}
        <div className="flex justify-between gap-2 mb-4">
          {otp.map((digit, index) => (
            <input
              key={index}
              type="text"
              maxLength={1}
              value={digit}
              ref={(el: HTMLInputElement | null) => {
                inputsRef.current[index] = el;
              }}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onPaste={handlePaste}
              className="w-10 h-10 sm:w-12 sm:h-12 text-center text-lg font-semibold border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          ))}
        </div>

        {/* Error Message*/}

        {error && (
          <div className="pb-2 text-start">
            <p className="text-red-500 text-sm">{error}</p>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full py-2 sm:py-3 bg-blue-500 text-white rounded-lg font-semibold cursor-pointer hover:bg-blue-600 transition"
           disabled={loading}
        >
          {loading ? "Verifing..." : "Verify Code"}
        </button>
        <p className="text-xs pt-4">Don't recive the code?</p>
        {timer > 0 ? (
          <p className="text-blue-600 text-sm p-4">
            Resend code in {timer} second
          </p>
        ) : (
          <button
            className=" text-blue-600 p-4 cursor-pointer font-medium text-sm"
            disabled={resedloading}
            onClick={handleResendOtp}
          >
            {resedloading ? "sending..." : "Resend Code"}
          </button>
        )}
      </form>
    </div>
  );
};

export default VerifyOtp;

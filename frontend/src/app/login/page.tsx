"use client";
import Loading from '@/components/Loading';
import { useAppSelector } from '@/redux/hooks';
import axios from 'axios';
import { redirect, useRouter } from 'next/navigation';
import React, { useState } from 'react'
import toast from 'react-hot-toast';

const LoginPage = () => {
  const {user, isAuth, loading:userLoading} = useAppSelector((store)=>store.auth);
  const [email, setEmail] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();


  const handleSubmit = async (e:React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email) {
      alert("Please enter your email");
      return;
    }

    try {
      setLoading(true);

      // Replace with your backend API
      const {data} = await axios.post(`http://localhost:5000/api/v1/login`, {
        email,
      });
     toast.success(data.message);
     router.push(`/verify?email=${email}`)
    } catch (error:any) {
      console.error(error?.response?.data?.message);
      toast.error(error?.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) return <Loading/>

  if (isAuth) redirect("/chat")

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-linear-to-br from-blue-50 to-blue-100">
      
      {/* Card */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 sm:p-8">
        
        {/* Title */}
        <h1 className="text-xl sm:text-2xl font-bold text-center text-gray-800 mb-2">
          Welcome to Chat App
        </h1>
        <p className='text-sm text-center text-gray-500 font-semibold mb-6'>Enter Your Email To Continue</p>
        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {/* Email Input */}
          <input
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 sm:py-3 border border-gray-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400 text-sm sm:text-base"
          />

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 sm:py-3 rounded-lg bg-blue-500 text-white font-semibold text-sm sm:text-base hover:bg-blue-600 transition duration-200 disabled:opacity-50 cursor-pointer"
          >
            {loading ? "Sending..." : "Send Verification Code"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default LoginPage

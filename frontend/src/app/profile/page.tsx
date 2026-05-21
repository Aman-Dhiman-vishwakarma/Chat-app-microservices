"use client";

import Loading from "@/components/Loading";
import { updateName } from "@/redux/features/authSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const { user, isAuth, loading } = useAppSelector((state: any) => state.auth);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const router = useRouter();

  useEffect(() => {
    if (user?.name) {
      setName(user?.name);
    }
  }, [user]);

  const handleSave = async () => {
    try {
      await dispatch(updateName(name)).unwrap();
      setIsEditing(false);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    if (!isAuth && !loading) {
      router.push("/login");
    }
  }, [isAuth, loading, router]);

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded-2xl shadow-md w-full max-w-md">
        {/* Header */}
        <div className="flex justify-between mb-4">
          <div className="flex items-center gap-2">
            <Link href={"/chat"}>
              <ArrowLeft className="bg-gray-300 rounded p-0.5" size={20} />
            </Link>

            <h2 className="text-lg font-semibold">Profile</h2>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="text-blue-600 cursor-pointer"
          >
            {isEditing ? "Cancel" : "Edit"}
          </button>
        </div>

        {/* Avatar */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 rounded-full bg-blue-500 text-white flex items-center justify-center text-xl font-bold">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
        </div>

        {/* Name Field */}
        <div>
          <label className="text-sm text-gray-500">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={!isEditing}
            className="w-full mt-1 p-2 border rounded-lg focus:ring-2 focus:ring-blue-400 disabled:bg-gray-100"
          />
        </div>

        {/* Save Button */}
        {isEditing && (
          <button
            onClick={handleSave}
            disabled={loading}
            className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 cursor-pointer"
          >
            {loading ? "Saving..." : "Save"}
          </button>
        )}
      </div>
    </div>
  );
}

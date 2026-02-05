import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";

export default function Onboarding() {
  const { user } = useAuth();
  const navigate = useNavigate();

  // 1. Updated state to include fullName
  const [formData, setFormData] = useState({
    fullName: "", // <--- New Field
    height: "",
    weight: "",
    mobile: "",
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);

    try {
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        // 2. Save the entered Name (fallback to Auth name if empty)
        displayName: formData.fullName || user.displayName || "", 
        photoURL: user.photoURL || "",
        role: "member",
        onboardingComplete: true,
        height: Number(formData.height),
        weight: Number(formData.weight),
        mobile: formData.mobile,
        createdAt: serverTimestamp(),
      });

      window.location.href = "/member"; 
      
    } catch (error) {
      console.error("Error saving profile:", error);
      alert("Failed to save profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-yellow-50 px-4 text-gray-900">
      <div className="w-full max-w-lg space-y-6 rounded-xl bg-white p-8 shadow-xl shadow-yellow-500/40 border border-yellow-200">
        
        <div className="text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900">Complete Your Profile</h2>
          <p className="mt-2 text-gray-600">
            We need a few details to customize your gym experience.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          
          {/* 3. NEW: Full Name Input */}
          <div>
            <label className="block text-sm font-bold text-gray-700">Full Name</label>
            <input
              type="text"
              required
              placeholder="John Doe"
              className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-yellow-500 focus:outline-none focus:ring-yellow-500 shadow-sm"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            />
          </div>

          {/* Height & Weight Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700">Height (cm)</label>
              <input
                type="number"
                required
                placeholder="175"
                className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-yellow-500 focus:outline-none focus:ring-yellow-500 shadow-sm"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700">Weight (kg)</label>
              <input
                type="number"
                required
                placeholder="70"
                className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-yellow-500 focus:outline-none focus:ring-yellow-500 shadow-sm"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
              />
            </div>
          </div>

          {/* Mobile Number */}
          <div>
            <label className="block text-sm font-bold text-gray-700">Mobile Number</label>
            <input
              type="tel"
              required
              placeholder="+1 234 567 890"
              className="mt-1 block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 focus:border-yellow-500 focus:outline-none focus:ring-yellow-500 shadow-sm"
              value={formData.mobile}
              onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-yellow-500 px-4 py-2 font-bold text-black hover:bg-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 disabled:opacity-50 transition-colors shadow-md shadow-yellow-500/30"
          >
            {loading ? "Saving..." : "Finish Setup & Enter Gym"}
          </button>
        </form>
      </div>
    </div>
  );
}
import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../lib/firebase";

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || "/member";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        console.log("🔐 Attempting sign in with email:", email);
        await signInWithEmailAndPassword(auth, email, password);
        console.log("✅ Sign in successful!");
        navigate(from, { replace: true });
      } else {
        console.log("📝 Attempting sign up with email:", email);
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        console.log("✅ Sign up successful! User ID:", userCredential.user.uid);
        console.log("➡️ Redirecting to onboarding...");
        navigate("/onboarding", { replace: true });
      }
    } catch (err: any) {
      console.error("❌ Authentication Error:", err);
      console.error("Error Code:", err.code);
      console.error("Error Message:", err.message);

      // Enhanced error handling with more specific messages
      switch (err.code) {
        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
          setError("Invalid email or password.");
          break;
        case "auth/email-already-in-use":
          setError("This email is already registered. Please sign in instead.");
          break;
        case "auth/weak-password":
          setError("Password should be at least 6 characters.");
          break;
        case "auth/invalid-email":
          setError("Please enter a valid email address.");
          break;
        case "auth/operation-not-allowed":
          setError("Email/password sign-up is not enabled. Please contact support.");
          console.error("⚠️ FIREBASE CONFIG: Email/Password authentication is not enabled in Firebase Console!");
          break;
        case "auth/network-request-failed":
          setError("Network error. Please check your internet connection.");
          break;
        case "auth/too-many-requests":
          setError("Too many failed attempts. Please try again later.");
          break;
        default:
          setError(`Failed to ${isLogin ? 'sign in' : 'sign up'}. Error: ${err.message}`);
          console.error("⚠️ Unexpected error. Check Firebase configuration and console logs.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-yellow-50 px-4 text-gray-900">
      {/* UPDATED CLASSES HERE:
         - shadow-xl shadow-yellow-500/40 (Soft yellow glow)
         - border-yellow-200 (Subtle yellow border to match)
      */}
      <div className="w-full max-w-md space-y-8 rounded-xl bg-white p-8 shadow-xl shadow-yellow-500/40 border border-yellow-200">

        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold tracking-tight text-gray-900">
            {isLogin ? "Welcome Back" : "Join the Gym"}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {isLogin ? "Sign in to access your dashboard" : "Start your fitness journey today"}
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4 rounded-md shadow-sm">
            <div>
              <label htmlFor="email-address" className="sr-only">Email address</label>
              <input
                id="email-address"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="relative block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-yellow-500 focus:outline-none focus:ring-yellow-500 sm:text-sm transition-colors"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="password" className="sr-only">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="relative block w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-gray-900 placeholder-gray-400 focus:border-yellow-500 focus:outline-none focus:ring-yellow-500 sm:text-sm transition-colors"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-600 border border-red-200">
              {error}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              // Added a subtle shadow to the button too
              className="group relative flex w-full justify-center rounded-md border border-transparent bg-yellow-500 px-4 py-2 text-sm font-bold text-black hover:bg-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-yellow-500/30"
            >
              {loading ? "Processing..." : (isLogin ? "Sign in" : "Sign up")}
            </button>
          </div>
        </form>

        <div className="text-center">
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            className="text-sm font-medium text-yellow-600 hover:text-yellow-700 transition-colors underline decoration-yellow-300 underline-offset-4"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}
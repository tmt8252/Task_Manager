import { useState } from "react";
import { supabase } from "./supabase-client";

export const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSignUp) {
      // 🟢 SIGN UP FLOW
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (signUpError) {
        console.error("Error signing up:", signUpError.message);
        alert(signUpError.message);
        return;
      }

      // ✅ Show alert + clear fields
      alert("Confirm your mail through email");
      setEmail("");
      setPassword("");
    } else {
      // 🟢 SIGN IN FLOW
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        console.error("Error signing in:", signInError.message);
        alert(signInError.message);
        return;
      }

      // ✅ Clear fields after successful sign-in
      setEmail("");
      setPassword("");
    }
  };

  return (
    <div className="bg-gray-800 h-screen flex flex-col justify-center">
      <div className="max-w-sm mx-auto p-6 bg-gray-900 text-white rounded-xl shadow-lg">
        <h2 className="text-2xl font-semibold text-center mb-6">
          {isSignUp ? "Sign Up" : "Sign In"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 rounded-md bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-zinc-600"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 rounded-md bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-zinc-600"
            required
          />

          <button
            type="submit"
            className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-md transition"
          >
            {isSignUp ? "Sign Up" : "Sign In"}
          </button>
        </form>

        <button
          onClick={() => setIsSignUp(!isSignUp)}
          className="w-full mt-4 bg-gray-800 hover:bg-gray-700 text-sm text-white py-2 rounded-md transition"
        >
          {isSignUp ? "Switch to Sign In" : "Switch to Sign Up"}
        </button>
      </div>
    </div>
  );
};

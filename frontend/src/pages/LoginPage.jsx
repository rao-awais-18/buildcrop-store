import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, KeyRound, MailCheck } from "lucide-react";
import axiosClient from "../api/axiosClient.js";
import { useAuth } from "../context/AuthContext.jsx";
import { siteConfig } from "../config/siteConfig.js";

export default function LoginPage() {
  // Modes: "login" | "register" | "verify_otp" | "forgot" | "reset_otp"
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    otp: "",
    newPassword: "",
  });
  const [error, setError] = useState("");
  const [infoMsg, setInfoMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login, refreshUser } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");
    setSubmitting(true);

    try {
      if (mode === "login") {
        const user = await login(formData.email, formData.password);
        navigate(user.role === "admin" || user.role === "staff" ? "/admin" : "/");
      } else if (mode === "register") {
        await axiosClient.post("/auth/register", {
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        });
        setInfoMsg("A 6-digit verification OTP has been sent to your email (check terminal if SMTP not set).");
        setMode("verify_otp");
      } else if (mode === "verify_otp") {
        const res = await axiosClient.post("/auth/verify-otp", {
          email: formData.email,
          otp: formData.otp,
        });
        localStorage.setItem("accessToken", res.data.accessToken);
        await refreshUser();
        navigate("/");
      } else if (mode === "forgot") {
        await axiosClient.post("/auth/forgot-password", { email: formData.email });
        setInfoMsg("Password reset 6-digit OTP sent to your email.");
        setMode("reset_otp");
      } else if (mode === "reset_otp") {
        await axiosClient.post("/auth/reset-password", {
          email: formData.email,
          otp: formData.otp,
          newPassword: formData.newPassword,
        });
        setInfoMsg("Password reset successful! Please sign in with your new password.");
        setMode("login");
      }
    } catch (err) {
      setError(err.message || "Request failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            {mode === "login" && "Welcome Back"}
            {mode === "register" && `Create ${siteConfig.brandName} Account`}
            {mode === "verify_otp" && "Verify Your Email"}
            {mode === "forgot" && "Forgot Password"}
            {mode === "reset_otp" && "Set New Password"}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {mode === "verify_otp"
              ? `Enter the 6-digit code sent to ${formData.email}`
              : mode === "forgot"
              ? "Enter your email to receive a 6-digit reset code"
              : `Sign in to continue to ${siteConfig.brandName}`}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}
        {infoMsg && (
          <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
            {infoMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                  placeholder="Rao Awais"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                  placeholder="03001234567"
                />
              </div>
            </>
          )}

          {(mode === "login" || mode === "register" || mode === "forgot") && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                placeholder="you@gmail.com"
              />
            </div>
          )}

          {(mode === "login" || mode === "register") && (
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-slate-700">Password</label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode("forgot");
                      setError("");
                      setInfoMsg("");
                    }}
                    className="text-xs text-primary font-semibold hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-lg border border-slate-300 text-sm"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {(mode === "verify_otp" || mode === "reset_otp") && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <MailCheck className="w-3.5 h-3.5 text-primary" /> 6-Digit Email OTP Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                value={formData.otp}
                onChange={(e) => setFormData({ ...formData, otp: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-center font-mono text-lg tracking-widest"
                placeholder="123456"
              />
            </div>
          )}

          {mode === "reset_otp" && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5 text-primary" /> New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={formData.newPassword}
                onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm"
                placeholder="Min 6 characters"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-primary hover:bg-primary-dark text-white font-semibold text-sm transition shadow-sm"
          >
            {submitting
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : mode === "register"
              ? "Send Verification OTP"
              : mode === "verify_otp"
              ? "Verify & Create Account"
              : mode === "forgot"
              ? "Send Reset OTP"
              : "Reset Password"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-600">
          {mode === "login" ? (
            <>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError("");
                  setInfoMsg("");
                }}
                className="text-primary font-semibold hover:underline"
              >
                Register with Email OTP
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                setInfoMsg("");
              }}
              className="text-primary font-semibold hover:underline"
            >
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

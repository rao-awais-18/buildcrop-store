import { useState } from "react";
import { User, Camera, MapPin, Lock, CheckCircle2, Upload } from "lucide-react";
import axiosClient from "../api/axiosClient.js";
import { useAuth } from "../context/AuthContext.jsx";

const AVATAR_PRESETS = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&h=300&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&h=300&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&h=300&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=300&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&h=300&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&h=300&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=300&h=300&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&h=300&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=300&h=300&fit=crop&crop=face",
  "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=300&h=300&fit=crop&crop=face",
];

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();

  const [formData, setFormData] = useState({
    fullName: user?.fullName || "",
    phone: user?.phone || "",
    avatar:
      user?.avatar && !user.avatar.includes("dicebear")
        ? user.avatar
        : AVATAR_PRESETS[0],
    street: user?.defaultAddress?.street || "",
    city: user?.defaultAddress?.city || "",
    postalCode: user?.defaultAddress?.postalCode || "",
  });

  const [passForm, setPassForm] = useState({ currentPassword: "", newPassword: "" });
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  // Local device image upload (converts small photo to compressed base64)
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) {
      alert("Please select an image smaller than 1MB.");
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, avatar: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setStatusMsg("");
    try {
      await axiosClient.patch("/auth/profile", {
        fullName: formData.fullName,
        phone: formData.phone,
        avatar: formData.avatar,
        defaultAddress: {
          street: formData.street,
          city: formData.city,
          postalCode: formData.postalCode,
        },
      });
      await refreshUser();
      setStatusMsg("Profile picture & details updated successfully!");
    } catch (err) {
      alert(err.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPass(true);
    try {
      await axiosClient.patch("/auth/change-password", passForm);
      setPassForm({ currentPassword: "", newPassword: "" });
      alert("Password changed successfully!");
    } catch (err) {
      alert(err.message || "Failed to change password");
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Account & Profile</h1>
        <p className="text-sm text-slate-500">
          Customize your profile photo, contact details, and default shipping address
        </p>
      </div>

      {statusMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2 font-medium">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Realistic Portraits + Local Photo Upload */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5 h-fit">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <img
                src={formData.avatar}
                alt={formData.fullName}
                className="w-24 h-24 rounded-full border-4 border-primary/20 bg-slate-100 object-cover shadow-sm"
              />
              <label
                title="Upload your own photo"
                className="absolute bottom-0 right-0 p-1.5 rounded-full bg-primary hover:bg-primary-dark text-white shadow cursor-pointer transition"
              >
                <Camera className="w-3.5 h-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            <h2 className="font-bold text-lg text-slate-900 mt-3">{user?.fullName}</h2>
            <p className="text-xs text-slate-500">{user?.email}</p>
            <span className="mt-2 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold uppercase">
              Role: {user?.role}
            </span>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-bold text-slate-700">Select Profile Photo</p>
              <label className="text-[11px] text-primary font-semibold flex items-center gap-1 cursor-pointer hover:underline">
                <Upload className="w-3 h-3" /> Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {AVATAR_PRESETS.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setFormData({ ...formData, avatar: url })}
                  className={`p-0.5 rounded-full border-2 transition overflow-hidden ${
                    formData.avatar === url
                      ? "border-primary scale-105 shadow-sm"
                      : "border-transparent hover:border-slate-300"
                  }`}
                >
                  <img
                    src={url}
                    alt="Portrait"
                    className="w-12 h-12 rounded-full object-cover bg-slate-100"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Personal Details & Password */}
        <div className="lg:col-span-2 space-y-6">
          <form
            onSubmit={handleProfileSave}
            className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
          >
            <h3 className="font-bold text-slate-900 flex items-center gap-2 border-b pb-3">
              <User className="w-4 h-4 text-primary" /> Personal & Delivery Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="pt-2">
              <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-3">
                <MapPin className="w-3.5 h-3.5 text-primary" /> Default Delivery Address (Auto-fills at Checkout)
              </p>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Street / House / Site Address"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="City"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Postal Code"
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-2.5 rounded-lg bg-primary hover:bg-primary-dark text-white text-sm font-semibold transition shadow-sm"
            >
              {savingProfile ? "Saving..." : "Save Profile Changes"}
            </button>
          </form>

          <form
            onSubmit={handlePasswordChange}
            className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4"
          >
            <h3 className="font-bold text-slate-900 flex items-center gap-2 border-b pb-3">
              <Lock className="w-4 h-4 text-primary" /> Change Password
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={passForm.currentPassword}
                  onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">New Password (Min 6 chars)</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={passForm.newPassword}
                  onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingPass}
              className="px-5 py-2 rounded-lg bg-secondary text-white text-sm font-semibold hover:opacity-90 transition"
            >
              {savingPass ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

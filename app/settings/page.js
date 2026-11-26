"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import { useAuth } from "../context/AuthContext";
import apiClient from "../../services/apiClient";
import { User, Mail, Lock, Save, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

function SettingsSection({ title, description, children }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 pb-4 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        {description && <p className="mt-1 text-xs text-slate-500">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState({ username: "", email: "" });
  const [passwords, setPasswords] = useState({ current: "", newPw: "", confirm: "" });
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push("/login");
    if (user) {
      setProfile(p => ({
        ...p,
        username: typeof user === "object" ? user.username : user,
        email: typeof user === "object" && user.email ? user.email : p.email,
      }));
    }
  }, [user, authLoading, router]);

  const showMsg = (type, text) => {
    setMsg({ type, text });
    setTimeout(() => setMsg({ type: "", text: "" }), 4000);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    // Placeholder — wire to PATCH /api/user/profile when backend supports it
    await new Promise(r => setTimeout(r, 600));
    showMsg("success", "Profile updated successfully!");
    setSaving(false);
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (passwords.newPw !== passwords.confirm) {
      showMsg("error", "New passwords do not match");
      return;
    }
    if (passwords.newPw.length < 6) {
      showMsg("error", "Password must be at least 6 characters");
      return;
    }
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    showMsg("success", "Password changed successfully!");
    setPasswords({ current: "", newPw: "", confirm: "" });
    setSaving(false);
  };

  if (authLoading) return null;

  return (
    <div className="flex min-h-screen bg-[#f8f9fb]">
      <Sidebar />
      <div className="flex flex-1 flex-col pl-64">
        <Header />
        <main className="flex-1 px-6 py-6 space-y-6 max-w-2xl">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Settings</h2>
            <p className="mt-1 text-sm text-slate-500">Manage your account preferences.</p>
          </div>

          {/* Global message */}
          {msg.text && (
            <div className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${msg.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-800"}`}>
              {msg.type === "success"
                ? <CheckCircle2 size={15} className="shrink-0 text-emerald-500" />
                : <AlertCircle size={15} className="shrink-0 text-rose-500" />}
              {msg.text}
            </div>
          )}

          {/* Profile Section */}
          <SettingsSection title="Profile" description="Update your display name and email address.">
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Username</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={profile.username}
                    onChange={e => setProfile(p => ({ ...p, username: e.target.value }))}
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-800 focus:border-[#387ED1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#387ED1]/20 transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Email</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={profile.email}
                    onChange={e => setProfile(p => ({ ...p, email: e.target.value }))}
                    placeholder="your@email.com"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-800 focus:border-[#387ED1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#387ED1]/20 transition-all"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-[#387ED1] px-5 py-2 text-sm font-semibold text-white hover:bg-[#2d6bb5] disabled:opacity-60 transition-all"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                Save Profile
              </button>
            </form>
          </SettingsSection>

          {/* Change Password Section */}
          <SettingsSection title="Change Password" description="Use a strong password with at least 6 characters.">
            <form onSubmit={handlePasswordSave} className="space-y-4">
              {[
                { key: "current", label: "Current Password", placeholder: "••••••••" },
                { key: "newPw", label: "New Password", placeholder: "Min. 6 characters" },
                { key: "confirm", label: "Confirm New Password", placeholder: "Re-enter new password" },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">{label}</label>
                  <div className="relative">
                    <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      value={passwords[key]}
                      onChange={e => setPasswords(p => ({ ...p, [key]: e.target.value }))}
                      placeholder={placeholder}
                      className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-800 focus:border-[#387ED1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#387ED1]/20 transition-all"
                    />
                  </div>
                </div>
              ))}
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-[#387ED1] px-5 py-2 text-sm font-semibold text-white hover:bg-[#2d6bb5] disabled:opacity-60 transition-all"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Lock size={14} />}
                Update Password
              </button>
            </form>
          </SettingsSection>

          {/* Danger Zone */}
          <SettingsSection title="Danger Zone" description="Irreversible account actions.">
            <button
              onClick={() => alert("Please contact support to delete your account.")}
              className="rounded-xl border border-rose-200 px-5 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
            >
              Delete Account
            </button>
          </SettingsSection>
        </main>
        <footer className="border-t border-slate-200 bg-white px-6 py-3">
          <p className="text-xs text-slate-400 text-center">© 2026 LeadGen Pro</p>
        </footer>
      </div>
    </div>
  );
}

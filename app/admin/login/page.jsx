"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import axios from "axios";
import toast from "react-hot-toast";
import { Loader2, Lock } from "lucide-react";
import {
  setAdminToken,
  setAdminUser,
  getAdminToken,
  isAdminTokenValid,
  clearAdminTokens,
  setAuthTimestamp,
} from "../../../utils/auth";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export default function AdminLoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  const hasChecked = useRef(false);
  const isRedirecting = useRef(false);
  const redirectTimeout = useRef(null);

  useEffect(() => {
    const savedEmail = localStorage.getItem("admin_remembered_email");
    if (savedEmail) {
      setForm((prev) => ({ ...prev, email: savedEmail }));
      setRememberMe(true);
    }
  }, []);

  useEffect(() => {
    if (hasChecked.current || isRedirecting.current) return;
    hasChecked.current = true;

    const checkAuth = async () => {
      try {
        await new Promise((resolve) => setTimeout(resolve, 100));
        const token = getAdminToken();

        if (!token) {
          setChecking(false);
          return;
        }

        if (!isAdminTokenValid()) {
          clearAdminTokens();
          setChecking(false);
          return;
        }

        try {
          const response = await axios.get(
            `${API_BASE_URL}/api/v1/users/admin/verify-token`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
              withCredentials: true,
              timeout: 8000,
            }
          );

          if (response.data.success && response.data.isAuthenticated) {
            isRedirecting.current = true;
            redirectTimeout.current = setTimeout(() => {
              window.location.replace("/admin/dashboard");
            }, 100);
            return;
          }
        } catch (verifyError) {
          if (verifyError.response?.status === 401) {
            clearAdminTokens();
          }
        }
        setChecking(false);
      } catch (err) {
        clearAdminTokens();
        setChecking(false);
      }
    };

    checkAuth();

    return () => {
      if (redirectTimeout.current) clearTimeout(redirectTimeout.current);
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleRememberMe = (e) => {
    setRememberMe(e.target.checked);
    if (!e.target.checked) {
      localStorage.removeItem("admin_remembered_email");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const email = form.email.trim();
    const password = form.password;

    if (!email || !password) {
      return toast.error("Please enter both email and password");
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/v1/users/admin/login`,
        {
          email: email.toLowerCase(),
          password,
        },
        {
          headers: { "Content-Type": "application/json" },
          withCredentials: true,
          timeout: 15000,
        }
      );

      if (!response.data.success || !response.data.token) {
        throw new Error(response.data.message || "Login failed");
      }

      if (response.data.user?.usertype?.toLowerCase() !== "admin") {
        throw new Error("Admin access required.");
      }

      setAdminToken(response.data.token, rememberMe);
      setAdminUser(response.data.user);
      setAuthTimestamp();

      if (rememberMe) {
        localStorage.setItem("admin_remembered_email", email);
      }

      isRedirecting.current = true;
      setTimeout(() => {
        window.location.replace("/admin/dashboard");
      }, 500);
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed. Please try again.");
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen bg-white flex flex-col items-center justify-center p-4"
      style={{ fontFamily: "SF Pro Display, Helvetica Neue, sans-serif" }}
    >
      <div className="mb-8">
        <Image
          src="/logo.svg"
          alt="Company Logo"
          width={160}
          height={40}
          priority
          className="h-auto w-auto"
        />
      </div>

      <div className="w-full max-w-[380px] bg-white border border-gray-100 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] p-8 rounded-sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label 
              className="block text-[#374151] mb-1.5"
              style={{ fontSize: "14px", fontWeight: "600" }}
            >
              Email address
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter email"
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-sm bg-white focus:outline-none focus:border-blue-500 text-gray-700 transition-all text-sm"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label 
                className="block text-[#374151]"
                style={{ fontSize: "14px", fontWeight: "600" }}
              >
                Password
              </label>
              <button type="button" className="text-[11px] text-gray-400 hover:underline">
                Forgot?
              </button>
            </div>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Password"
              disabled={loading}
              className="w-full px-3 py-2 border border-gray-300 rounded-sm bg-white focus:outline-none focus:border-blue-500 text-gray-700 transition-all text-sm"
            />
          </div>

          <div className="flex items-center gap-2 py-1">
            <input
              type="checkbox"
              id="rememberMe"
              checked={rememberMe}
              onChange={handleRememberMe}
              disabled={loading}
              className="w-3.5 h-3.5 border-gray-300 rounded cursor-pointer accent-blue-500"
            />
            <label htmlFor="rememberMe" className="text-xs text-[#4b5563] cursor-pointer select-none font-medium">
              Remember Me
            </label>
          </div>

          <div className="border border-gray-200 rounded-sm p-3 bg-[#fafafa] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 border-2 border-gray-300 bg-white rounded-sm cursor-pointer"></div>
              <span className="text-sm text-gray-600 font-medium">I'm not a robot</span>
            </div>
            <div className="flex flex-col items-center">
              <img 
                src="https://www.gstatic.com/recaptcha/api2/logo_48.png" 
                alt="captcha" 
                className="w-7 h-7 opacity-70"
              />
              <span className="text-[9px] text-gray-400 font-medium leading-tight">reCAPTCHA</span>
              <div className="flex gap-1 text-[7px] text-gray-400">
                <span>Privacy</span>
                <span>-</span>
                <span>Terms</span>
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-[#4285f4] hover:bg-[#357ae8] text-white px-10 py-2 rounded-sm flex items-center gap-2 transition-all disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <span style={{ fontSize: "14px", fontWeight: "600" }}>Sign in</span>
                  <Lock className="w-3 h-3" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
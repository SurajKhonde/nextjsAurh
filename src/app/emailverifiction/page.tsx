"use client";

import Link from "next/link";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";

export default function EmailVerification() {
  const [otp, setOtp] = useState<string[]>(Array(6).fill(""));
  const [error, setError] = useState<string>("");
  const inputsRef = useRef<HTMLInputElement[]>([]);
  const router = useRouter();

  const handleChange = (value: string, index: number) => {
    if (/^\d?$/.test(value)) {
      const newOtp = [...otp];
      newOtp[index] = value;
      setOtp(newOtp);

      if (value && index < 5) {
        inputsRef.current[index + 1]?.focus();
      }

      // If all fields are filled, call API
      if (newOtp.every((digit) => digit !== "")) {
        verifyOtp(newOtp.join(""));
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const verifyOtp = async (otpValue: string) => {
    setError(""); // reset error

    try {
      const res = await fetch("/api/users/emailverification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ otp: otpValue }),
      });

      const data = await res.json();

      if (data.success) {
        router.push("/dashboard");
      } else {
        setError("Invalid OTP. Please try again.");
        setOtp(Array(6).fill(""));
        inputsRef.current[0]?.focus();
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
      setOtp(Array(6).fill(""));
      inputsRef.current[0]?.focus();
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div
        className={`bg-white shadow-lg rounded-xl p-8 w-[550px] h-[300px] text-center border ${
          error ? "border-red-500" : "border-transparent"
        }`}
      >
        <h2 className="text-2xl font-semibold mb-6">Email Verification</h2>

        <div className="flex justify-between gap-4">
          {otp.map((digit, index) => (
            <input
              key={index}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              ref={(el) => {
                if (el) inputsRef.current[index] = el;
              }}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="w-14 h-14 text-center text-lg font-semibold border border-black rounded focus:outline-none focus:border-blue-500"
            />
          ))}
        </div>

        {error && <p className="text-red-500 mt-4">{error}</p>}

        <div className="mt-8">
          <Link href="/dashboard" className="text-blue-500 underline">
            Resend mail
          </Link>
        </div>
      </div>
    </div>
  );
}

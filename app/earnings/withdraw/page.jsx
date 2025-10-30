"use client";
import React, { useState } from "react";
import { z } from "zod"; // Import Zod
import { useRouter } from "next/navigation";
import ProgressBar from "../../components/ProgressBar";
import StyleSolidTypeRounded from "@/app/components/StyleSolidTypeRounded";
import { useAuth } from "@/app/contexts/AuthProvider";

const SetupLayout = () => {
  const router = useRouter();
  const [email, setEmail] = useState(""); // Initial state matches SSR
  const [emailError, setEmailError] = useState(""); // Initial state matches SSR

  // Define Zod schema for email validation
  const emailSchema = z.string().email("Invalid email address");

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value); // Update email state
    validateEmail(value); // Validate the email as the user types
  };

  const validateEmail = (value) => {
    try {
      emailSchema.parse(value); // Validate the email using Zod
      setEmailError(""); // Clear any error if valid
    } catch (error) {
      setEmailError(error.errors[0].message); // Set the error message
    }
  };
  const { user } = useAuth();

  return (
    <div className="relative flex flex-col flex-grow p-6">
      <div className="max-w-2xl w-full mx-auto pt-8 h-full flex flex-col flex-grow">
        <button
          className="w-7 h-8 rounded-full hover:bg-gray-100"
          onClick={() => router.back()}
        >
          <img alt="Frame" src="/assets/svgs/backbutton.svg" />
        </button>

        <ProgressBar totalSteps={2} currentStep={1} />

        <div className="mt-8 h-full space-y-6 flex flex-col flex-grow animate-slide-in-right pr-[4%] pl-[2%]">
          <h1>Withdraw Earnings</h1>
          <p className="text-gray-600">
            To proceed with your withdrawal, please enter your email
            address below.
          </p>
          <p>Withdrawable Amount:</p>
          <p className="!mt-1">{user && user.coin}</p>
          <div className="space-y-4 flex flex-col flex-grow">
            <div>
              {/* Email Input */}
              <label className="block font-semibold text-xl text-black mb-2">
               Email Address :
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={handleEmailChange} // Validate email dynamically as user types
                className={`pl-6 pr-12 w-full py-[17px] px-[17px] border-2 ${emailError && email.length !== 0
                    ? "border-red-500"
                    : "border-[#E5E5E5]"
                  } rounded-[29px] text-base text-left focus:border-[#7C5CFC] focus:outline-none`}
              />

              {/* Email Validation Error */}
              {emailError && email.length !== 0 && (
                <div className="flex items-center gap-2 pl-2 mt-2">
                  <StyleSolidTypeRounded className="w-5 h-5" color="#EF4949" />
                  <div className="text-red-500">{emailError}</div>
                </div>
              )}
            </div>
          </div>

          <button
            className="w-full bg-Primary-500 text-white py-3 rounded-full text-base font-medium cursor-pointer transition-opacity duration-200 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={emailError || email.length === 0}
            onClick={() => {router.push("/earnings/confirm"); sessionStorage.setItem("stripe", email)}}
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};

export default SetupLayout;

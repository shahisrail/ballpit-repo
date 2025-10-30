"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { z } from "zod"; // Import Zod for validation
import StyleSolidTypeRounded from "@/app/components/StyleSolidTypeRounded";
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
} from "firebase/auth";
import { auth } from "@/app/config/firebase";
import Button from "@/app/components/Button";

function SetAccount() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [isLoading, setLoading] = useState(false);
  const router = useRouter();

  const handleSignUp = async () => {
    if (!emailError) {
      try {
        setLoading(true);
        await createUserWithEmailAndPassword(auth, email, "TempPassw0rd!");
        await sendEmailVerification(auth.currentUser);
        setLoading(false);
        router.push(`/auth/signup/email/verify`);
      } catch (e) {
        setLoading(false);
        if (e.code === "auth/email-already-in-use") {
          setEmailError("Email is alredy in use.");
        } else {
          console.error(e.code);
        }
      }
    }
  };

  // Zod Schema for Email Validation
  const emailSchema = z.string().email("Invalid email address");

  // Validate Email Function
  const validateEmail = (value) => {
    try {
      emailSchema.parse(value); // Validate email using Zod
      setEmailError(""); // Clear error message if validation passes
    } catch (error) {
      // Extract the first error message from Zod
      setEmailError(error.errors[0].message); // Gets "Invalid email address"
    }
  };

  // Handle Email Input Change
  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value); // Update email state
    validateEmail(value); // Validate email dynamically
  };

  return (
    <>
      <h1>What's your email?</h1>
      <p className="text-gray-600">
        To proceed with creating your Ballpitt account, please enter your email
        address below.
      </p>

      <div className="flex flex-col flex-grow space-y-2">
        {/* Email Input */}
        <input
          type="email"
          value={email}
          onChange={handleEmailChange} // Validate email as the user types
          placeholder="Email address"
          className={`pl-6 pr-6 w-full px-5 py-4 rounded-full focus:outline-none focus:ring-2 text-[16px]
            ${emailError && email.length > 0
              ? "border-red-500 focus:ring-red-500" // Danger style for invalid input
              : "border-gray-300 focus:ring-Primary-500"
            } // Default style for valid/neutral input
          border`}
        />

        {/* Email Validation Error Message */}
        {emailError && email.length !== 0 && (
          <div className="flex items-center gap-2 pl-2 mt-2">
            <StyleSolidTypeRounded className="w-5 h-5" color="#EF4949" />
            <div className="text-red-500">{emailError}</div>
          </div>
        )}
      </div>

      {/* Continue Button */}
      <Button
        type="primary"
        onClick={handleSignUp}
        disabled={email.length === 0 || emailError}
        isLoading={isLoading}
      >
        Continue
      </Button>
    </>
  );
}

export default SetAccount;

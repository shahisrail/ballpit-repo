"use client";

import { useEffect, useState } from "react";
import { z } from "zod"; // Import Zod
import { useRouter } from "next/navigation";
import StyleSolidTypeRounded from "../../components/StyleSolidTypeRounded";
import { auth } from "@/app/config/firebase";
import Button from "@/app/components/Button";
import { signIn, useSession } from "next-auth/react";
import { useNewNotification } from "@/app/contexts/NewNotificationProvider";
import { firebaseClientLogin } from "../../utils/firebase/firebaseClientLogin"; 


function Login() {
  const router = useRouter();
  const [email, setEmail] = useState(""); // Initial state matches SSR
  const [password, setPassword] = useState(""); // Initial state matches SSR
  const [emailError, setEmailError] = useState(""); // Initial state matches SSR
  const [passwordError, setPasswordError] = useState(""); // State for password error
  const [showPassword, setShowPassword] = useState(false); // Initial state matches SSR
  const [loading, setLoading] = useState(false);
  const { showNotification } = useNewNotification()
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "authenticated") {
      showNotification("Welcome to Ballpitt!", 'success')
      router.push("/swipe");
    }
  }, [status]);

  const handleSignIn = async () => {
    try {
      setLoading(true);
  
      // Step 1: NextAuth sign-in
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });
  
      if (res?.error) {
        throw res.error;
      }
  
      // Step 2: Firebase client-side login
      await firebaseClientLogin(email, password);
  
      setLoading(false);
      showNotification("Welcome to Ballpitt!", "success");
      router.push("/swipe");
    } catch (e) {
      setLoading(false);
      showNotification("Invalid credentials. Please try again.", "error");
    }
  };
  

  // Define Zod schema for email validation
  const emailSchema = z.string().email("Invalid email address");

  // Define Zod schema for password validation
  const passwordSchema = z
  .string()
  .min(6, "Password must be at least 6 characters long.")
  .regex(/[a-z]/, "Password must include at least one lowercase letter.")
  .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
  .regex(/[0-9]/, "Password must include at least one number.")
  .regex(
    /^[a-zA-Z0-9!@#$%^&*()_+={}\[\]:;"'<>,.?/~`^|-]+$/,
    "Password may contain letters, numbers, and special characters."
  );


  const validateEmail = (value) => {
    try {
      emailSchema.parse(value); // Validate the email using Zod
      setEmailError(""); // Clear any error if valid
    } catch (error) {
      setEmailError(error.errors[0].message); // Set the error message
    }
  };

  const validatePassword = (value) => {
    try {
      passwordSchema.parse(value); // Validate the password using Zod
      setPasswordError(""); // Clear any error if valid
    } catch (error) {
      setPasswordError(error.errors[0].message); // Set the error message
    }
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;
    setEmail(value); // Update email state
    validateEmail(value); // Validate the email as the user types
  };

  const handlePasswordChange = (e) => {
    const value = e.target.value;
    setPassword(value); // Update password state
    validatePassword(value); // Validate the password as the user types
  };

  const togglePasswordVisibility = () => {
    setShowPassword((prevState) => !prevState); // Toggle the password visibility state
  };

  return (
    <div className="relative flex-grow flex flex-col animate-slide-in-right p-4 pb-6">
      <div className="px-6 flex flex-col flex-grow mt-[28%]">
        <h1 className="text-[41px] font-semibold mb-3 text-gray-900">Login</h1>
        <p className="text-xl text-gray-500 mb-8 mt-0">
          Enter your account details to login to your account
        </p>

        <div className="space-y-10">
          <div>
            {/* Email Input */}
            <label className="block font-semibold text-lg text-black mb-2">
              Email:
            </label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={handleEmailChange}
              className={`pl-6 pr-10 w-full py-[13px] px-[13px] border-2 text-[16px] ${emailError && email.length !== 0
                ? "border-red-500"
                : "border-[#E5E5E5]"
                } rounded-[29px] text-left focus:border-Primary-500 focus:outline-none`}
              style={{ fontSize: "16px" }} // Ensures no zoom on mobile
            />


            {/* Email Validation Error */}
            {emailError && email.length !== 0 && (
              <div className="flex items-center gap-2 pl-2 mt-2">
                <StyleSolidTypeRounded className="w-5 h-5" color="#EF4949" />
                <div className="text-red-500">{emailError}</div>
              </div>
            )}
            <p className="pl-4 text-[#5f5f6c] mt-4 text-base">
              Have you never registered before?{" "}
              <span
                className="text-Primary-500 cursor-pointer"
                onClick={() => router.push("/")}
              >
                Let's start here.
              </span>
            </p>
          </div>

          <div>
            {/* Password Input */}
            <label className="block font-semibold text-lg text-black mb-2">
              Password:
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your Password"
                value={password}
                onChange={handlePasswordChange}
                className={`pl-6 pr-10 w-full py-[13px] px-[13px] border-2 text-[16px] ${passwordError && password.length !== 0
                  ? "border-red-500"
                  : "border-[#E5E5E5]"
                  } rounded-[29px] text-left focus:border-Primary-500 focus:outline-none`}
                style={{ fontSize: "16px" }} // Prevents zooming
              />

              {/* Icon for toggling password visibility */}
              <img
                src={
                  showPassword
                    ? "/assets/svgs/view-off.svg"
                    : "/assets/svgs/view.svg"
                }
                alt="Toggle visibility"
                className="absolute top-1/2 right-6 transform -translate-y-1/2 cursor-pointer"
                onClick={togglePasswordVisibility} // Pass the function reference here
              />
            </div>

            {/* Password Validation Error */}
            {passwordError && password.length !== 0 && (
              <div className="flex items-center gap-2 pl-2 mt-2">
                <StyleSolidTypeRounded className="w-5 h-5" color="#EF4949" />
                <div className="text-red-500">{passwordError}</div>
              </div>
            )}

            <p className="pl-4 text-[#5f5f6c] mt-4 text-base">
              Forgot Password?{" "}
              <span
                className="text-Primary-500 cursor-pointer"
                onClick={() => router.push("/auth/resetinput")}
              >
                Reset it here.
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-grow items-end">
          <Button
            type="primary"
            full
            disabled={
              emailError ||
              email.length === 0 ||
              passwordError ||
              password.length === 0
            }
            onClick={handleSignIn}
            isLoading={loading}
          >
            Login
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Login;

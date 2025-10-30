"use client";
import { useEffect, useState } from "react";
import { z } from "zod"; // Import Zod for validation
import { useRouter } from "next/navigation";
import Modal from "@/app/components/Modal";
import { auth } from "@/app/config/firebase";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  updatePassword,
} from "firebase/auth";
import Button from "@/app/components/Button";
import { signIn } from "next-auth/react";

function Reset() {
  const router = useRouter();
  const [confirmPassword, setconfirmPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPasswordError, setconfirmPasswordError] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [passwordMatchError, setPasswordMatchError] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false); // Toggle visibility for old password
  const [showNewPassword, setShowNewPassword] = useState(false); // Toggle visibility for new password
  const [show, setshow] = useState(false);
  const [isLoading, setLoading] = useState(false);

  const handleSetPassword = async () => {
    try {
      setLoading(true);
      // await signInWithEmailAndPassword(auth.currentUser.email, "TempPassw0rd!");
      const credential = EmailAuthProvider.credential(
        auth.currentUser.email,
        "TempPassw0rd!"
      );
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, newPassword);
      await signIn("credentials", {
        redirect: false,
        email: auth.currentUser.email,
        password: newPassword,
      });
      setLoading(false);
      router.push("/auth/signup/success");
    } catch (e) {
      console.log(e.code);
      setLoading(false);
    }
  };

  // Define Zod schema for password validation
  const passwordSchema = z
    .string()
    .min(6, "Password must be at least 6 characters long.")
    .regex(/[a-z]/, "Password must include at least one lowercase letter.")
    .regex(/[A-Z]/, "Password must include at least one uppercase letter.")
    .regex(/[0-9]/, "Password must include at least one number.");

  const validatePassword = (password, isNewPassword = false) => {
    try {
      passwordSchema.parse(password); // Validate the password using Zod
      if (isNewPassword)
        setNewPasswordError(""); // Clear error for new password
      else setconfirmPasswordError(""); // Clear error for old password
    } catch (error) {
      const errorMessage = error.errors[0].message; // Get the first error message
      if (isNewPassword) setNewPasswordError(errorMessage);
      else setconfirmPasswordError(errorMessage);
    }
  };

  const handleConfirmPasswordChange = (e) => {
    const value = e.target.value;
    setconfirmPassword(value); // Update old password state
    validatePassword(value); // Validate old password dynamically
  };

  const handleNewPasswordChange = (e) => {
    const value = e.target.value;
    setNewPassword(value); // Update new password state
    validatePassword(value, true); // Validate new password dynamically

    // Check if old and new passwords are the same
    if (value !== confirmPassword) {
      setPasswordMatchError("Confirm password must be same as your password.");
    } else {
      setPasswordMatchError(""); // Clear match error if they are different
    }
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword((prevState) => !prevState); // Toggle old password visibility
  };

  const toggleNewPasswordVisibility = () => {
    setShowNewPassword((prevState) => !prevState); // Toggle new password visibility
  };

  const onClose = () => {
    setshow(false);
  };

  useEffect(() => {
    if (!auth.currentUser) {
      router.push("/auth/signin");
    }
  }, []);

  return (
    <div className="relative flex-grow flex flex-col animate-slide-in-right p-4 pb-6">
      <div className="flex flex-col flex-grow px-5 mt-[20%]">
        <div className="space-y-8 flex flex-col flex-grow">
          <h1 className="text-4xl font-semibold mb-3 text-gray-900">
            Set Password For Your Account
          </h1>
          <p className="text-xl text-gray-500 mb-8 mt-0">
            Please set your password for enhanced security and privacy.
          </p>

          <div className="space-y-10">
            {/* Old Password Input */}
            <div>
              <label className="block font-semibold text-lg text-black mb-2">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"} // Toggle between "text" and "password"
                  placeholder="Enter your new password."
                  value={confirmPassword}
                  onChange={handleConfirmPasswordChange} // Validate old password dynamically
                  className={`pl-6 pr-12 w-full py-[17px] px-[17px] border-2 ${confirmPasswordError ? "border-red-500" : "border-[#E5E5E5]"
                    } rounded-[29px] text-base text-left focus:border-[#7C5CFC] focus:outline-none`}
                />
                {/* Icon for toggling old password visibility */}
                <img
                  src={
                    showConfirmPassword
                      ? "/assets/svgs/view-off.svg"
                      : "/assets/svgs/view.svg"
                  }
                  alt="Toggle visibility"
                  className="absolute top-1/2 right-6 transform -translate-y-1/2 cursor-pointer"
                  onClick={toggleConfirmPasswordVisibility} // Pass the function reference
                />
              </div>
              {/* Old Password Error */}
              {confirmPasswordError && (
                <div className="pl-4 text-red-500 mt-2">
                  {confirmPasswordError}
                </div>
              )}
            </div>

            {/* New Password Input */}
            <div>
              <label className="block font-semibold text-lg text-black mb-2">
                Confirm Password:
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? "text" : "password"} // Toggle between "text" and "password"
                  placeholder="Enter your password again."
                  value={newPassword}
                  onChange={handleNewPasswordChange} // Validate new password dynamically
                  className={`pl-6 pr-12 w-full py-[17px] px-[17px] border-2 ${passwordMatchError
                    ? "border-red-500"
                    : "border-[#E5E5E5]"
                    } rounded-[29px] text-base text-left focus:border-[#7C5CFC] focus:outline-none`}
                />
                {/* Icon for toggling new password visibility */}
                <img
                  src={
                    showNewPassword
                      ? "/assets/svgs/view-off.svg"
                      : "/assets/svgs/view.svg"
                  }
                  alt="Toggle visibility"
                  className="absolute top-1/2 right-6 transform -translate-y-1/2 cursor-pointer"
                  onClick={toggleNewPasswordVisibility} // Pass the function reference
                />
              </div>
              {/* Password Match Error */}
              {passwordMatchError && (
                <div className="pl-4 text-red-500 mt-2">
                  {passwordMatchError}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-grow items-end">
            <Button
              isLoading={isLoading}
              full
              disabled={
                !newPassword.length ||
                !confirmPassword.length ||
                passwordMatchError
              }
              onClick={handleSetPassword}
            >
              Set Password
            </Button>
          </div>
        </div>
        <Modal
          isOpen={show}
          overlayClassName="animate-slideUp"
          noCloseButton={true}
          className="rounded-t-[32px]"
          onClose={onClose}
        >
          <div className="flex flex-col px-6 pt-8 max-w-[600px]">
            <div className="flex flex-col justify-center items-center py-1 w-20 min-h-[80px] rounded-[999px]">
              <img
                loading="lazy"
                src="/assets/svgs/success.svg"
                alt="Purchase success checkmark"
                className="object-contain w-full aspect-square"
              />
            </div>
            <div className="flex flex-col mt-6 w-full">
              <h1 className="text-[32px]">Password Set Complete</h1>
              <p className="text-gray-600">
                {" "}
                Your password has been successfully! You can now proceed to log
                in with your new password.
              </p>
            </div>
            <button
              className="gap-2.5 self-stretch px-6 mt-6 w-full text-base font-medium tracking-normal leading-none text-white whitespace-nowrap bg-indigo-600 rounded-full min-h-[64px]"
              aria-label="Close purchase success window"
              onClick={() => router.push("/auth/signin")}
            >
              Set Password
            </button>
          </div>
        </Modal>
      </div>
    </div>
  );
}

export default Reset;

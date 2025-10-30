"use client";
import { useState } from "react";
import { z } from "zod"; // Import Zod for validation
import { useRouter } from "next/navigation";
import Modal from "@/app/components/Modal";

function Reset() {
  const router = useRouter();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [oldPasswordError, setOldPasswordError] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [passwordMatchError, setPasswordMatchError] = useState("");
  const [showOldPassword, setShowOldPassword] = useState(false); // Toggle visibility for old password
  const [showNewPassword, setShowNewPassword] = useState(false); // Toggle visibility for new password
  const [show, setshow] = useState(false);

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
      else setOldPasswordError(""); // Clear error for old password
    } catch (error) {
      const errorMessage = error.errors[0].message; // Get the first error message
      if (isNewPassword) setNewPasswordError(errorMessage);
      else setOldPasswordError(errorMessage);
    }
  };

  const handleOldPasswordChange = (e) => {
    const value = e.target.value;
    setOldPassword(value); // Update old password state
    validatePassword(value); // Validate old password dynamically
  };

  const handleNewPasswordChange = (e) => {
    const value = e.target.value;
    setNewPassword(value); // Update new password state
    validatePassword(value, true); // Validate new password dynamically

    // Check if old and new passwords are the same
    if (value === oldPassword) {
      setPasswordMatchError("New password should not match the old password.");
    } else {
      setPasswordMatchError(""); // Clear match error if they are different
    }
  };

  const toggleOldPasswordVisibility = () => {
    setShowOldPassword((prevState) => !prevState); // Toggle old password visibility
  };

  const toggleNewPasswordVisibility = () => {
    setShowNewPassword((prevState) => !prevState); // Toggle new password visibility
  };

  const onClose = () => {
    setshow(false);
  };

  return (
    <div className="relative flex-grow flex flex-col animate-slide-in-right p-4 pb-6">
      <button
        className="w-7 h-8 rounded-full hover:bg-gray-100 mt-3"
        onClick={() => router.back()}
      >
        <img alt="Frame" src="/assets/svgs/backbutton.svg" />
      </button>
      <div className="flex flex-col flex-grow px-5 mt-[20%]">
        <div className="space-y-8 flex flex-col flex-grow">
          <h1 className="text-[41px] font-semibold mb-3 text-gray-900">
            Password Reset
          </h1>
          <p className="text-2xl text-gray-500 mb-8 mt-0">
            Reset your password by entering a new one in the fields below
          </p>

          <div className="space-y-10">
            {/* Old Password Input */}
            <div>
              <label className="block font-semibold text-xl text-black mb-2">
                Old Password:
              </label>
              <div className="relative">
                <input
                  type={showOldPassword ? "text" : "password"} // Toggle between "text" and "password"
                  placeholder="Enter old Password"
                  value={oldPassword}
                  onChange={handleOldPasswordChange} // Validate old password dynamically
                  className={`pl-6 pr-12 w-full py-[17px] px-[17px] border-2 ${
                    oldPasswordError ? "border-red-500" : "border-[#E5E5E5]"
                  } rounded-[29px] text-base text-left focus:border-[#7C5CFC] focus:outline-none`}
                />
                {/* Icon for toggling old password visibility */}
                <img
                  src={
                    showOldPassword
                      ? "/assets/svgs/view-off.svg"
                      : "/assets/svgs/view.svg"
                  }
                  alt="Toggle visibility"
                  className="absolute top-1/2 right-6 transform -translate-y-1/2 cursor-pointer"
                  onClick={toggleOldPasswordVisibility} // Pass the function reference
                />
              </div>
              {/* Old Password Error */}
              {oldPasswordError && (
                <div className="pl-4 text-red-500 mt-2">{oldPasswordError}</div>
              )}
            </div>

            {/* New Password Input */}
            <div>
              <label className="block font-semibold text-xl text-black mb-2">
                New Password:
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? "text" : "password"} // Toggle between "text" and "password"
                  placeholder="Enter new Password"
                  value={newPassword}
                  onChange={handleNewPasswordChange} // Validate new password dynamically
                  className={`pl-6 pr-12 w-full py-[17px] px-[17px] border-2 ${
                    newPasswordError || passwordMatchError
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
              {/* New Password Error */}
              {newPasswordError && (
                <div className="pl-4 text-red-500 mt-2">{newPasswordError}</div>
              )}
              {/* Password Match Error */}
              {passwordMatchError && (
                <div className="pl-4 text-red-500 mt-2">
                  {passwordMatchError}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-grow items-end">
            <button
              className="w-full bg-Primary-500 text-white py-4 rounded-full text-base font-medium cursor-pointer transition-opacity duration-200 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={
                !newPassword.length || !oldPassword.length || passwordMatchError
              }
              onClick={() => setshow(true)}
            >
              Reset Password
            </button>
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
              <h1 className="text-[32px]">Password Reset Complete</h1>
              <p className="text-gray-600">
                {" "}
                Your password has been reset successfully! You can now proceed
                to log in with your new password.
              </p>
            </div>
            <button
              className="gap-2.5 self-stretch px-6 mt-6 w-full text-base font-medium tracking-normal leading-none text-white whitespace-nowrap bg-indigo-600 rounded-full min-h-[64px]"
              aria-label="Close purchase success window"
              onClick={() => router.push("/auth/login")}
            >
              Continue
            </button>
          </div>
        </Modal>
      </div>
    </div>
  );
}

export default Reset;

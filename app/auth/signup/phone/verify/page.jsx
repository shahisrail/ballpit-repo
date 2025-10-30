"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import OtpInput from "./optinput";
import { useAuth } from "@/app/contexts/AuthProvider";
import Button from "@/app/components/Button";
import { PhoneAuthProvider, signInWithCredential } from "firebase/auth";
import { auth } from "@/app/config/firebase";

function SetAccount2() {
  const router = useRouter();
  const [otp, setOtp] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [timeLeft, setTimeLeft] = useState(90);
  const [hasError, setHasError] = useState(false);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef(null);
  const { otpConfirm } = useAuth();

  const handleConfirmOtpCode = async () => {
    try {
      if (otp.length === 6) {
        setLoading(true);
        if (otpConfirm === null) {
          const vId = sessionStorage.getItem("verificationId");
          if (vId.length === 0) {
            router.push("/auth/signin");
          } else {
            const credential = PhoneAuthProvider.credential(vId, otp);
            const result = await signInWithCredential(auth, credential);
            setLoading(false);
          }
        } else {
          const result = await otpConfirm.confirm(otp);
          setLoading(false);
        }
      }
      router.push("/auth/signup/success");
    } catch (e) {
      setLoading(false);
      switch (e.code) {
        case "auth/invalid-verification-code":
          setHasError(true);
          break;
        default:
          console.log(e);
          break;
      }
    }
  };

  useEffect(() => {
    if (!otpConfirm) {
      // router.push("/auth/signin");
    }
    startTimer();
    return () => clearInterval(timerRef.current);
  }, []);

  const startTimer = () => {
    setIsActive(true);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          // setHasError(true); // Set error state when timer runs out
          setIsActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const resetTimer = () => {
    setTimeLeft(90);
    setHasError(false); // Reset error state
    setOtp("");
    startTimer();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  return (
    <>
      <h1>Enter your verification code</h1>
      <p className="text-gray-600">
        Please enter the verification code that was sent to your phone number to
        proceed.
      </p>
      <div className="space-y-4 flex flex-col flex-grow">
        <div className="relative text-[20px] tracking-[-0.01em] leading-[125%] font-medium font-[Mona-Sans] text-Primary-500 text-left">
          Edit phone number
        </div>
        {/* Pass hasError to OtpInput */}
        <OtpInput
          value={otp}
          onChange={(val) => {
            setOtp(val);
          }}
          hasError={hasError}
        />
        <div className="flex items-center gap-2">
          {hasError ? (
            <>
              <p>Failed to verify code</p>
              <button
                onClick={resetTimer}
                className="text-Primary-500 text-[20px] font-medium hover:text-purple-700 transition-colors"
              >
                Resend Again
              </button>
            </>
          ) : (
            <>
              <p>Did not receive code?</p>
              <button
                onClick={isActive ? undefined : resetTimer}
                className={`text-Primary-500 text-[20px] ${
                  isActive
                    ? "cursor-default"
                    : "hover:text-purple-700 transition-colors"
                }`}
              >
                Resend in {formatTime(timeLeft)}
              </button>
            </>
          )}
        </div>
      </div>
      <Button
        isLoading={loading}
        disabled={otp.length !== 6}
        onClick={handleConfirmOtpCode}
      >
        Confirm Code
      </Button>
    </>
  );
}

export default SetAccount2;

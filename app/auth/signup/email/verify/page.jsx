"use client";
import { useState, useEffect, useRef } from "react";
import { auth } from "@/app/config/firebase";
import { sendEmailVerification } from "firebase/auth";
import { useRouter } from "next/navigation";
import Button from "@/app/components/Button";

export default function Page() {
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [timer, setTimer] = useState(60);
  const intervalRef = useRef(null);
  const verificationRef = useRef(null);
  const [isVerified, setIsVerified] = useState(false);

  const checkEmailVerification = () => {
    if (verificationRef.current) clearInterval(verificationRef.current);

    verificationRef.current = setInterval(async () => {
      if (!auth.currentUser) return;

      try {
        await auth.currentUser.reload();
        if (auth.currentUser.emailVerified) {
          setIsVerified(true);
          clearInterval(verificationRef.current);
          router.push("/auth/signup/set-password");
        }
      } catch (error) {
        console.error("Error checking verification:", error);
      }
    }, 5000);

    return verificationRef.current;
  };

  const countdown = () => {
    setTimer(60);
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    if (!auth.currentUser) {
      router.push("/auth/signin");
      return;
    }

    if (auth.currentUser.emailVerified) {
      router.push("/auth/signup/set-password");
      return;
    }

    checkEmailVerification();
    countdown();

    return () => {
      if (verificationRef.current) clearInterval(verificationRef.current);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const resendVerification = async () => {
    try {
      if (auth.currentUser.emailVerified) {
        router.push("/");
      } else {
        setSending(true);
        await sendEmailVerification(auth.currentUser);
        countdown();
        setSending(false);
      }
    } catch (e) {
      setSending(false);
    }
  };

  return (
    <>
      <h1>Your login link was sent!</h1>
      <p className="text-gray-600">
        We sent an email with a verification link to{" "}
        {auth.currentUser ? auth.currentUser.email : ""}. If you’re unable to
        find the email, please check your spam folder
      </p>

      <div className="flex flex-col flex-grow justify-end">
        <Button type="primary" className="mb-4">
          Open email app
        </Button>

        <Button
          onClick={resendVerification}
          disabled={timer > 0}
          isLoading={sending}
          type="secondary"
        >
          I did not get an email, Resend {timer > 0 ? `(${timer}s)` : ""}
        </Button>
      </div>
    </>
  );
}

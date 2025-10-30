import { useRouter } from "next/navigation";
import * as React from "react";
import { useNotification } from "@/app/contexts/NotificationProvider";

export default function OnboardingButtons(props) {
  const { onClick } = props;
  const router = useRouter();
  const { showNotification } = useNotification()
  return (
    <div className="flex flex-col mt-4 px-6 w-full text-base font-medium tracking-tight z-30">
      <button
        className="gap-2.5 self-stretch px-6 w-full text-indigo-600 bg-orange-200 rounded-full min-h-[64px]"
        aria-label="Create Account"
        onClick={onClick}
      >
        Create your Account here
      </button>
      <button
        className="gap-2.5 self-stretch px-6 mt-4 w-full text-orange-200 whitespace-nowrap bg-indigo-600 rounded-full border border-orange-200 border-solid min-h-[64px]"
        aria-label="Login"
        onClick={() => {
          router.push("/auth/signin");
        }}
      >
        Login
      </button>
    </div >
  );
}

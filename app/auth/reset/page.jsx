"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

function Reset() {
  const router = useRouter();
  const Next = () => {
    router.push("/auth/reset1");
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
        <h1 className="text-[41px] font-semibold mb-3 text-gray-900">
          Password Reset <br />
          Email Sent!{" "}
        </h1>
        <p className="text-2xl text-gray-500 mb-8 mt-0">
          We sent a password reset email to{" "}
          <span className="text-Primary-500">unflow@mail.com.</span> If you're
          unable to find the email, please check your spam folder
        </p>
        <div className="flex flex-col flex-grow justify-end">
          <button
            className="w-full bg-Primary-500 text-white py-4 rounded-full text-base font-medium mb-4 hover:opacity-90 transition-opacity duration-200"
            onClick={Next}
          >
            Open email app
          </button>
          <button className="w-full border-2 border-Primary-500 text-Primary-500 py-4 rounded-full text-base font-medium hover:bg-Primary-500 hover:text-white transition-all duration-200">
            I did not get an email, Resend
          </button>
        </div>
      </div>
    </div>
  );
}

export default Reset;

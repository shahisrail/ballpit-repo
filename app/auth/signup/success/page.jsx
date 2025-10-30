"use client";
import React from "react";
import { useRouter } from "next/navigation";

function App() {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-Primary-500 flex items-center justify-center m-[-30px] bg-[0_-152px] bg-[url('/assets/images/verify_success.png')] bg-cover">
      <div className="w-full max-w-[390px] h-[844px] px-8 flex flex-col items-center justify-center text-center">
        {/* Background Image */}
        <div className="mt-[285px] mb-[20px]">
          <div className="flex mt-[55px]">
            <h1 className="mr-[-20px] w-full relative text-[60px] tracking-[-0.04em] leading-[96%] font-semibold font-['Bricolage_Grotesque'] text-center inline-block text-Secondary-500">
              Setup
            </h1>
            <h1 className="w-full relative text-[60px] tracking-[-0.04em] leading-[96%] font-semibold font-['Bricolage_Grotesque'] text-center inline-block text-white">
              your
            </h1>
          </div>
          <h1 className=" w-full relative text-[60px] tracking-[-0.04em] leading-[96%] font-semibold font-['Bricolage_Grotesque'] text-center inline-block text-white">
            account
          </h1>
          <p className="ml-[-78px] w-[145%] relative text-[26px] tracking-[-0.01em] leading-[130%] font-[Mona-Sans] text-Primary-800 text-center inline-block">
            Share a bit about yourself and find someone who truly matches your
            vibe. You can always update your information later in your profile
            settings.
          </p>
        </div>

        {/* Setup Button */}
        <button
          className="w-[110%] h-[64px] py-4 bg-Secondary-500 backdrop-blur-lg text-Primary-bg-Primary-500 rounded-full
                    font-semibold text-[20px] hover:text-white hover:bg-white/25 transition-colors"
          onClick={() => router.push("/setup/0")}
        >
          Setup Account
        </button>
      </div>
    </div>
  );
}

export default App;

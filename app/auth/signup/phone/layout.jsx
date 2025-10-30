"use client";

import { useParams, useRouter } from "next/navigation";
import ProgressBar from "@/app/components/ProgressBar";

const SetupLayout = (props) => {
  const router = useRouter();
  const params = useParams();
  return (
    <div className="relative flex flex-col flex-grow p-4">
      <div className="max-w-2xl w-full mx-auto pt-8 h-full flex flex-col flex-grow">
        <button
          className="w-7 h-8 rounded-full hover:bg-gray-100"
          onClick={() => router.back()}
        >
          <img alt="Frame" src="/assets/svgs/backbutton.svg" />
        </button>

        <ProgressBar
          totalSteps={2}
          currentStep={window.location.href.indexOf("verify") === -1 ? 1 : 2}
        />

        <div className="mt-8 h-full space-y-6 flex flex-col flex-grow animate-slide-in-right pr-[4%] pl-[2%]">
          {props.children}
        </div>
      </div>
    </div>
  );
};

export default SetupLayout;

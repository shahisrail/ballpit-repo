import * as React from "react";

export default function NavigationIcon({ src, hasNotification = false }) {
  return (
    <div className="flex flex-col flex-1 shrink justify-center items-center self-stretch py-5 my-auto basis-0 min-h-[64px]">
      <div className="flex relative gap-2.5 items-start w-7">
        <img loading="lazy" src={src} alt="" className="object-contain z-0 shrink-0 my-auto w-7 aspect-square" />
        {hasNotification && (
          <div className="flex absolute top-0 right-0 z-0 gap-2.5 items-center self-start p-0.5 w-3">
            <div className="flex self-stretch my-auto w-2 h-2 bg-red-500 rounded-full border-2 border-white border-solid min-h-[8px]" />
          </div>
        )}
      </div>
    </div>
  );
}
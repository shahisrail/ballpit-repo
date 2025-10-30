import * as React from "react";
import { useAuth } from "../contexts/AuthProvider";

export function CoinBalanceInfo() {
  const { user } = useAuth()
  return (
    <div className="flex flex-col justify-center px-4 py-3.5 w-full font-medium bg-violet-100 min-h-[52px]">
      <div className="flex gap-10 justify-between items-center w-full min-h-[24px]">
        <div className="flex gap-2 items-center self-stretch my-auto text-lg tracking-tight leading-none">
          <div className="flex gap-2 items-center self-stretch my-auto text-black">
            <img
              loading="lazy"
              src="/assets/images/coin_small.png"
              alt=""
              className="object-contain shrink-0 self-stretch my-auto w-6 aspect-square"
            />
            <div className="self-stretch my-auto">My Coins:</div>
          </div>
          <div className="self-stretch my-auto text-indigo-600 text-ellipsis">
            {user && user.coin}
          </div>
        </div>
        <button 
          className="flex items-center self-stretch my-auto text-base tracking-normal leading-none text-indigo-600"
          aria-label="Buy coins"
        >
          <div className="gap-2.5 self-stretch px-2 my-auto text-ellipsis">
            Buy Coins
          </div>
        </button>
      </div>
    </div>
  );
}
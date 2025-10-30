import * as React from "react";

export function CoinPackage({ coins, price, bestValue, className, onClick }) {
  return (
    <div className={`flex gap-4 ml-2 w-[95%] bg-white rounded-3xl ${className}`} onClick={onClick}>
      <div className="flex flex-1 shrink gap-4 items-center h-[6.5vh] basis-5 min-w-[240px]">
        <img
          loading="lazy"
          src="https://firebasestorage.googleapis.com/v0/b/ballpittdev.firebasestorage.app/o/assets%2Fcoin_large.png?alt=media&token=ba8443fb-0b54-4aaa-b204-e49b94d97efc"
          alt=""
          className="object-contain shrink-0 self-stretch my-auto w-14 aspect-square"
        />
        <div className="flex flex-col flex-1 shrink self-stretch my-auto basis-0">
          <div className="text-xl tracking-tight leading-tight text-black">
            {coins.toLocaleString()} Coins
          </div>
          <div className="mt-1 text-base tracking-normal leading-none text-indigo-600 text-ellipsis">
            ${price.toFixed(2)}
          </div>
        </div>
      </div>
      {bestValue && (
        <div className="gap-2 self-stretch px-2.5 py-1.5 my-auto text-xs tracking-normal leading-tight text-white bg-emerald-500 min-h-[28px] rounded-[999px] text-ellipsis">
          Best Value
        </div>
      )}
    </div>
  );
}
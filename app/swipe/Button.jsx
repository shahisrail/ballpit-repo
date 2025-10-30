import * as React from "react";

export default function IconButton({ src, alt, hasNotification, onClick }) {
  return (
    <div className="flex relative gap-2.5 justify-center items-start self-stretch px-2 my-auto w-10 h-10 bg-white min-h-[40px]">
      <img
        loading="lazy"
        src={src}
        alt={alt}
        onClick={onClick}
        className="object-contain z-0 shrink-0 my-auto w-6 aspect-square"
      />
      {hasNotification && (
        <div className="flex absolute top-2 right-2 z-0 gap-2.5 items-center self-start p-0.5 w-3">
          <div className="flex self-stretch my-auto w-2 h-2 bg-red-500 rounded-full border-2 border-white border-solid min-h-[8px]" />
        </div>
      )}
    </div>
  );
}
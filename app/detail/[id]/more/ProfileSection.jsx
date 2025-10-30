import * as React from "react";

export default function ProfileSection({ title, content }) {
  return (
    <div className="flex flex-col w-full">
      <div className="text-2xl font-semibold tracking-tight leading-none text-black">
        {title}
      </div>
      <div className="mt-2 text-lg tracking-normal leading-none text-gray-600">
        {content}
      </div>
    </div>
  );
}
"use client";
import * as React from "react";
import  IconButton  from "./Button";
import { useRouter } from "next/navigation";

export default function DiscoverHeader({onClick}) {
  const router = useRouter();
  return (
    <div className="flex flex-col px-4 pt-[3vh] pb-4 bg-white border-b border-zinc-200 max-w-[530px]">
      <div className="flex gap-10 justify-between items-center w-full">
        <IconButton 
          src="/assets/svgs/reply_active.svg" 
          alt="Menu"
          onClick={onClick}
        />
        <div className="self-stretch my-auto text-xl font-medium tracking-tight leading-tight text-black">
          Discover
        </div>
        <IconButton 
          src="/assets/svgs/notification.svg" 
          alt="Notifications"
          hasNotification={true}
          onClick={() => router.push("/notification")}
        />
      </div>
    </div>
  );
}
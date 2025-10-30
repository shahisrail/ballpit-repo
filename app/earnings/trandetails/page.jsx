"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/app/components/Header";

const SetupLayout = () => {
    const router = useRouter();
    const user = JSON.parse(sessionStorage.getItem('sender'));
    const gift = JSON.parse(sessionStorage.getItem('gift'));

    return (
        <div className="relative flex flex-col items-start flex-grow p-6">
            <Header text="Transaction Details" routing="/profile" />
            <div className="w-full flex justify-center py-7 hover:cursor-pointer"
                onClick={() => router.push("/earnings/trandetails2")}
            >
                <img src="/assets/images/flower.png" className="rounded-[30px] border-2 border-[#7b6bfb]" />
            </div>

            <div className="space-y-4 flex flex-col flex-grow border-1 border-t w-full border-[#dddcdc]">
                <div className="w-full flex justify-between py-3">
                    <p className="font-semibold">Gift Name:</p>
                    <p>{gift && gift.name}</p>
                </div>
                <div className="w-full flex justify-between py-3">
                    <p className="font-semibold">Cost:</p>
                    <p>{gift && gift.cost}</p>
                </div>
                <div className="w-full flex justify-between py-3">
                    <p className="font-semibold">Amount ($):</p>
                    <p className="text-[#10BC83]">+${sessionStorage.getItem('amount')}</p>
                </div>
                <div className="w-full flex justify-between py-3">
                    <p className="font-semibold">Sent By:</p>
                    <div className="flex gap-2">
                        <img src="/assets/images/avatar2.png" className="w-[30px] mr-1" />
                        <p>{user && user.name}</p>
                    </div>

                </div>
                <div className="w-full flex justify-between py-3">
                    <p className="font-semibold">Date:</p>
                    <p>{sessionStorage.getItem('date')}</p>
                </div>
            </div>
        </div>
    );
};

export default SetupLayout;
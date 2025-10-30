"use client";
import React from "react";
import Header from "@/app/components/Header";

const SetupLayout = () => {
    const amount = sessionStorage.getItem('amount');
    return (
        <div className="relative flex flex-col items-start flex-grow p-6">
            <Header text="Transaction Details" />
            <div className="w-full flex justify-center py-10 hover:cursor-pointer">
                <p className="font-semibold text-4xl">-${amount}</p>
            </div>

            <div className="space-y-4 flex flex-col flex-grow border-t border-1 border-[#dddcdc]  w-full ">
                <div className="w-full flex justify-between py-3">
                    <p className="font-semibold">Stripe Name:</p>
                    <p>{sessionStorage.getItem('email')}</p>
                </div>
                <div className="w-full flex justify-between py-3">
                    <p className="font-semibold">Amount:</p>
                    <p>${amount}</p>
                </div>
                <div className="w-full flex justify-between py-3">
                    <p className="font-semibold">Commision:</p>
                    <p className="text-[#EF4949]">-${Number(amount * 74 / 7000).toFixed(2)}</p>
                </div>
                <div className="w-full flex justify-between py-3">
                    <p className="font-semibold">You got:</p>
                    <p>${Number(amount * 6926 / 7000).toFixed(2)}</p>
                </div>
            </div>
        </div>
    );
};

export default SetupLayout;
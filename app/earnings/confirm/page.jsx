"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import ProgressBar from "../../components/ProgressBar";
import Modal from "@/app/components/Modal";
import { useAuth } from "@/app/contexts/AuthProvider";
import { loadStripe } from "@stripe/stripe-js";

const SetupLayout = () => {
  const router = useRouter();
  const [show, setshow] = useState(false);
  const stripePromise = loadStripe(
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
  );

  const onClose = () => {
    setshow(false);
  };
  const { user } = useAuth();

  const handleCheckout = async () => {
    const stripe = await stripePromise;

    try {
      // Call the API route to create a checkout session
      const response = await fetch("/api/stripe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: user.coin * 98, // Amount in cents
          currency: "usd",
          type: true
        }),
      });

      if (!response.ok) {
        throw new Error(
          `Failed to create Stripe Checkout session: ${response.statusText}`
        );
      }

      const session = await response.json();

      // Redirect user to Stripe Checkout
      const result = await stripe.redirectToCheckout({
        sessionId: session.id,
      });

      if (result.error) {
        console.error(result.error.message);
      }

      setshow(true);
    } catch (error) {
      console.error("Error during checkout:", error);
    }
  };

  return (
    <div className="relative flex flex-col flex-grow p-6">
      <div className="max-w-2xl w-full mx-auto pt-8 h-full flex flex-col flex-grow">
        <button
          className="w-7 h-8 rounded-full hover:bg-gray-100"
          onClick={() => router.back()}
        >
          <img alt="Frame" src="/assets/svgs/backbutton.svg" />
        </button>

        <ProgressBar totalSteps={2} currentStep={2} />

        <div className="relative mt-8 h-full space-y-6 flex flex-col flex-grow animate-slide-in-right pr-[4%] pl-[2%]">
          <h1>Confirm Withdrawal</h1>
          <p className="text-gray-600">
            Please confirm your withdrawal details to ensure everything is
            correct before proceeding.
          </p>
          <p>Amount:</p>
          <p className="font-semibold !mt-1">${user && user.coin}</p>
          <p>EEmail Address:</p>
          <p className="font-semibold !mt-1">
            {sessionStorage.getItem("stripe")}
          </p>
          <p>Commission:</p>
          <p className="font-semibold !mt-1">
            ${user && (user.coin * 0.02).toFixed(2)}
          </p>
          <p>You Get:</p>
          <p className="font-semibold !mt-1">${user && user.coin * 0.98}</p>
          {/* <div className="space-y-4 flex flex-col flex-grow mt-2">
                    </div> */}
          <button
            className="absolute bottom-0 left-0 w-full mb-5 bg-Primary-500 text-white py-3 rounded-full text-base font-medium cursor-pointer transition-opacity duration-200 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => handleCheckout()}
          >
            Continue
          </button>
        </div>
        <Modal
          isOpen={show}
          overlayClassName="animate-slideUp"
          noCloseButton={true}
          className="rounded-t-[32px]"
          onClose={onClose}
        >
          <div className="flex flex-col px-6 pt-8 max-w-[600px]">
            <div className="flex flex-col justify-center items-center py-1 w-20 min-h-[80px] rounded-[999px]">
              <img
                loading="lazy"
                src="/assets/svgs/success.svg"
                alt="Purchase success checkmark"
                className="object-contain w-full aspect-square"
              />
            </div>
            <div className="flex flex-col mt-6 w-full">
              <h1 className="text-[32px]">Withdrawal Complete</h1>
              <p className="text-gray-600">
                {" "}
                You have successfully purchased Your withdrawal has been
                successfully processed! Your earnings will be sent to your
                Stripe account shortly.
              </p>
            </div>
            <button
              className="gap-2.5 self-stretch px-6 mt-6 w-full text-base font-medium tracking-normal leading-none text-white whitespace-nowrap bg-indigo-600 rounded-full min-h-[64px]"
              aria-label="Close purchase success window"
              onClick={() => router.push("/earnings")}
            >
              Close
            </button>
          </div>
        </Modal>
      </div>
    </div>
  );
};

export default SetupLayout;

"use client";
import { useState } from "react";
import { CoinPackage } from "./CoinPackage";
import Header from "../components/Header";
import { CoinBalanceInfo } from "./CoinInfo";
import Modal from "../components/Modal";
import { useRouter } from "next/navigation";
import { useAuth } from "../contexts/AuthProvider";
import { useSession } from "next-auth/react";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";

const coinPackages = [
  { coins: 1400, price: 14.8, bestValue: true },
  { coins: 70, price: 0.84 },
  { coins: 350, price: 4.2 },
  { coins: 700, price: 7.4 },
  { coins: 3500, price: 37.0 },
  { coins: 7000, price: 74.0 },
  { coins: 17500, price: 184.0 },
  { coins: 20000, price: 219.9 }
];

function CoinBalance() {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [select, setSelect] = useState(true);
  const [coin, setCoin] = useState(0);
  const [price, setPrice] = useState(0);
  const [showPayPal, setShowPayPal] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();
  const { user } = useAuth();

  const handlePackageClick = (index, pkg) => {
    setSelectedIndex(index);
    setSelect(false);
    setCoin(pkg.coins);
    setPrice(pkg.price);
  };

  const handleBuy = () => {
    console.log(process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID);
    if (selectedIndex !== null) {
      console.log("Selected coins:", coin, "Price:", price);
      setShowPayPal(true);
    }
  };

  const createOrder = () => {
    console.log("Creating order with coins:", coin, "Price:", price);
    return fetch("/api/paypal/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coin, price })
    })
      .then(response => response.json())
      .then(order => order.id);
  };

  const onApprove = data => {
    return fetch("/api/paypal/capture-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderID: data.orderID })
    })
      .then(response => response.json())
      .then(orderData => {
        console.log("Transaction completed for", coin, "coins at price", price);
        alert(`Transaction completed successfully!`);
        setShowSuccess(true);
        setShowPayPal(false);
      });
  };

  const onClose = () => {
    setShowSuccess(false);
  };

  return (
    <div className="flex flex-col mx-auto w-full bg-white max-w-[480px]">
      <Header text="Coin Balance" />
      <CoinBalanceInfo />
      <div className="flex overflow-hidden flex-col flex-1 justify-center w-full font-medium">
        <div className="flex flex-col w-full">
          {coinPackages.map((pkg, index) => (
            <CoinPackage
              key={index}
              coins={pkg.coins}
              price={pkg.price}
              bestValue={pkg.bestValue}
              className={`mt-[2vh] ${selectedIndex === index ? "shadow-[0px_0px_0px_6px_#FFF,0px_0px_0px_8px_rgba(91,73,239,0.80)]" : ""}`}
              onClick={() => handlePackageClick(index, pkg)}
            />
          ))}
        </div>
      </div>
      <div className="flex gap-4 items-start px-6 pt-[1vh] pb-6 w-full text-base font-medium tracking-normal leading-none text-white border-t border-zinc-200">
        <button
          className={`flex-1 shrink opacity-0.6 gap-2.5 self-stretch px-6 w-full ${select ? "bg-Primary-200" : "bg-Primary-500"} rounded-full min-h-[60px] min-w-[240px]`}
          aria-label="Buy coins"
          onClick={handleBuy}
        >
          Buy
        </button>
      </div>
      <Modal isOpen={showSuccess} overlayClassName="animate-slideUp" noCloseButton={true} className="rounded-t-[32px]" onClose={onClose}>
        <div className="flex flex-col px-6 pt-8 max-w-[600px]">
          <div className="flex flex-col justify-center items-center py-1 w-20 min-h-[80px] rounded-[999px]">
            <img loading="lazy" src="/assets/svgs/success.svg" alt="Purchase success checkmark" className="object-contain w-full aspect-square" />
          </div>
          <div className="flex flex-col mt-6 w-full">
            <h1 className="text-[32px]">Purchase Successful</h1>
            <p className="text-gray-600">
              You have successfully purchased
              <span className="font-medium text-indigo-600 ml-1">{coin} Coins</span> and your balance has been updated!
            </p>
          </div>
          <button
            className="gap-2.5 self-stretch px-6 mt-6 mb-4 w-full text-base font-medium tracking-normal leading-none text-white whitespace-nowrap bg-indigo-600 rounded-full min-h-[64px]"
            aria-label="Close purchase success window"
            onClick={() => router.push("/swipe")}
          >
            Continue
          </button>
        </div>
      </Modal>
      {showPayPal && (
        <Modal isOpen={showPayPal} onClose={() => setShowPayPal(false)} mx={true}>
          <div className="p-4">
            <PayPalScriptProvider options={{ clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID }}>
              <PayPalButtons createOrder={createOrder} onApprove={onApprove} />
            </PayPalScriptProvider>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default CoinBalance;

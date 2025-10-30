"use client";
import React, { useState, useEffect } from "react";
import ChatStatus from "@/app/chat/common/ChatStatus";
import Header from "@/app/components/Header";
import {
  getStorage,
  ref as storageRef,
  getDownloadURL,
} from "firebase/storage"; // Alias storage ref
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { getDatabase, ref as dbRef, onValue } from "firebase/database";
import { storage } from "@/app/config/firebase";
import { useAuth } from "@/app/contexts/AuthProvider";
import { useNewNotification } from "@/app/contexts/NewNotificationProvider";
import Avatar from "@/app/components/Avatar";
import { useChat } from "@/app/contexts/ChatProvider";

const GiftStore = () => {
  const router = useRouter();
  const { data: session } = useSession();
  const { user, updateUser } = useAuth();
  const [receiver, setReceiver] = useState({});
  const [usergift, setUsergift] = useState([]);
  const [gift, setGift] = useState([]);
  const [receiverOnlineStatus, setReceiverOnlineStatus] = useState(false);
  const [select, setSelect] = useState(null);
  const { showNotification } = useNewNotification();
  const { sendMessage } = useChat();

  const fetchOnlineStatus = (receiver_id) => {
    const db = getDatabase(); // Initialize Firebase Realtime Database
    const onlineRef = dbRef(db, `online/${receiver_id}`); // Reference to the specific receiver_id in the `online` collection

    // Listen for changes in the online status
    onValue(onlineRef, (snapshot) => {
      const status = snapshot.val(); // Get the value from the database
      if (status !== null) {
        setReceiverOnlineStatus(status); // Update the state with the online status (true/false)
      } else {
        console.warn(
          `Receiver ID ${receiver_id} not found in the online database.`
        );
        setReceiverOnlineStatus(false); // Default to offline if the receiver_id is not found
      }
    });
  };
  const [imageUrl, setImageUrl] = useState(null);

  const fetchUserData = async (receiver_id) => {
    try {
      const response = await fetch(`/api/users?id=${receiver_id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      if (!response.ok) {
        throw new Error("Failed to fetch user data");
      }
      const data = await response.json();
      setImageUrl(data.uid);
      try {
        // Fetch Firebase URLs and place gifts in the correct position

        setUsergift(data.gift);
      } catch (gifterror) {
        console.error("Error fetching gift images:", gifterror.message);
      }

      setReceiver(data);
    } catch (err) {
      console.error("Error fetching user data:", err.message);
    }
  };

  const fetchAllgift = async () => {
    try {
      const response = await fetch("/api/gifts", {
        method: "GET",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch user data");
      }

      const data = await response.json(); // Parse the JSON response
      const shuffledGifts = data.sort(() => Math.random() - 0.5);
      setGift(shuffledGifts);
    } catch (err) {
      console.error("Error fetching user data:", err.message);
    }
  };
  useEffect(() => {
    if (session?.user?.id) {
      const receiverId = sessionStorage.getItem("receiver");
      fetchUserData(receiverId);
      fetchOnlineStatus(receiverId);
      fetchAllgift();
    }
  }, [session]);

  const send = async () => {
    if (user.coin >= select.cost) {
      const response = await fetch(`/api/users?id=${user.uid}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          coin: user.coin - select.cost,
        }),
      });
      if (!response.ok) {
        throw new Error("Network response was not ok");
      } else {
        const updatedUser = await response.json();
        if (updateUser) {
          updateUser({
            coin: updatedUser.coin
          });
        }
        sessionStorage.setItem("gift", JSON.stringify(select));
        let chat = sessionStorage.getItem("chat");
        if (chat) {
          router.back();
          sendMessage({ url: select.url, type: 'gift' }, 'gift');
          sessionStorage.clear();
        }
        else {
          router.push(`/detail/${sessionStorage.getItem("receiver")}`);
        }
      }
    } else {
      showNotification("You don't have enough coins.", 'error')
    }
  };
  const handleSelect = (gift) => {
    setSelect(gift); // Update the selected gift state
  };

  // Filter out liked gifts from the all gifts array
  const filteredGifts = gift.filter(
    (allGift) => !usergift.some((likedGift) => likedGift.id === allGift.id)
  );
  const GiftItem = (props) => {
    const { url, name, cost, className, id, isSelected, onClick } = props;

    return (
      <div
        className={`flex flex-col min-w-[112px] rounded-xl focus-within:bg-[#efedfd] focus:outline-none ring-offset-4 p-2 ${isSelected ? "bg-[#efedfd]" : "hover:bg-[#efedfd]"
          } hover:cursor-pointer ${className}`}
        tabIndex={0}
        onClick={onClick}
      >
        <img className="h-[84px] w-[95px] m-2" src={url} />
        <p className="mt-2 w-full text-base font-bricolage">{name}</p>
        <div className="mt-1 flex items-center">
          <img className="h-5" src="/assets/images/coin_small.png" />
          <p className="text-Primary-500 text-sm font-mona-sans ml-2">{cost}</p>
        </div>
      </div>
    );
  };
  
  return imageUrl && (
    <>
      <Header text="Gift Store" />
      <div className="p-4 w-full flex items-center">
        {/* <img className="rounded-full h-10" src={imageUrl} /> */}
        <Avatar
          src={imageUrl}
          className="border-solid border-[0.5px] border-Grey-500 object-cover rounded-full h-12 w-12"
        />
        <div className="flex flex-col ml-3">
          <p className="text-base font-bricolage">{receiver.name}</p>
          <ChatStatus status={receiverOnlineStatus ? "online" : "offline"} />
        </div>
      </div>
      <div className="w-full bg-Primary-800 p-4 flex items-center">
        <img className="h-6" src="/assets/images/coin_small.png" />
        <span className="font-bricolage ml-2">My Coins:</span>
        <span className="font-bricolage text-Primary-500 ml-2">
          {user && user.coin}
        </span>
        <span
          className="font-mona-sans text-Primary-500 ml-auto cursor-pointer text-base"
          onClick={() => router.push("/coins")}
        >
          Buy Coins
        </span>
        <img src="/assets/svgs/arrow-left-small.svg" className="h-5 ml-2" />
      </div>
      <div className="w-full flex flex-col flex-grow overflow-auto">
        <div className="w-full p-4">
          <p className="font-bricolage text-lg w-full">
            {receiver.name} likes these gifts
          </p>
          <div className="mt-2 w-full flex overflow-auto">
            {usergift.map((item) => (
              <GiftItem
                key={item.id}
                url={item.url}
                name={item.name}
                cost={item.cost}
                className="mr-2"
                id={item.id}
                isSelected={select?.id === item.id} // Pass selected state
                onClick={() => handleSelect(item)} // Handle click
              />
            ))}
          </div>
        </div>
        <hr />
        <p className="font-bricolage text-lg w-full pt-[15px] pl-[18px]">
          All Gifts
        </p>
        <div className="px-6 py-2 w-full flex flex-grow overflow-auto">
          {/* Row */}

          <div className="grid grid-cols-3 gap-2 w-full">
            {/* Column */}
            {filteredGifts.map((item) => (
              <GiftItem
                key={item.id}
                url={item.url}
                name={item.name}
                cost={item.cost}
                className="mr-2"
                id={item.id}
                isSelected={select?.id === item.id} // Pass selected state
                onClick={() => handleSelect(item)} // Handle click
              />
            ))}
          </div>
        </div>
      </div>
      <hr />
      <div className="w-full p-4 pt-4 pb-6 flex justify-center items-center">
        <div className="flex flex-col flex-grow w-full items-center min-h-[60px]">
          <button
            className="p-4 rounded-full flex w-full justify-center items-center bg-Grey-800"
            onClick={() => router.back()}
          >
            Cancel
          </button>
        </div>
        <div className="flex flex-col flex-grow w-full items-center ml-4 min-h-[60px]">
          <button
            className="p-4 rounded-full flex w-full justify-center items-center bg-Primary-500 text-white"
            onClick={() => send()}
          >
            Send Gift
          </button>
        </div>
      </div>
    </>
  );
};

export default GiftStore;

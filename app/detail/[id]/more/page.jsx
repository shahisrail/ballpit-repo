"use client";
import React from "react";
import InterestTag from "@/app/components/InterestTag";
import ProfileSection from "./ProfileSection";
import { useParams, useRouter } from "next/navigation";
import IconButton from "@/app/swipe/Button";
import MenuBar from "@/app/components/MenuBar";
import { getStorage, ref, listAll, getDownloadURL, getMetadata } from "firebase/storage";
import { useEffect, useState } from "react";
import { ref as dataref, onValue, push } from "firebase/database";
import { database } from "../../../config/firebase";
import ActionButton from "@/app/components/ActionButton";
import Modal from "@/app/components/Modal";
import { useAuth } from "@/app/contexts/AuthProvider";
import { useSession } from "next-auth/react";

export default function UserProfile() {
  const router = useRouter();
  const interests = JSON.parse(sessionStorage.getItem("interests"));
  const birthday = JSON.parse(sessionStorage.getItem("birthday"));
  const [online, setOnline] = useState();
  const { id } = useParams();
  const [show, setshow] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const { user } = useAuth();
  const { data: session } = useSession();
  const handleCheckboxChange = () => {
    setIsChecked(!isChecked); // Toggle checkbox state
  };
  const onClose = () => {
    setshow(false);
  };
  const Chat = () => {
    setshow(false);
    setEnable(true);
  };
  useEffect(() => {
    if (id) {
      fetchDefaultPhotos(id); // Fetch default photos once user is available
      const onlineRef = dataref(database, `online/${id}`);
      onValue(onlineRef, (snapshot) => {
        setOnline(snapshot.val());
      });
    }
  }, [id]);
  const [photos, setPhotos] = useState([]);
  const fetchDefaultPhotos = async (uid) => {
    const storage = getStorage(); // Initialize Firebase Storage
    const photoDirRef = ref(storage, "profileimages/"); // Reference to the directory where photos are stored

    try {
      const result = await listAll(photoDirRef); // List all files in the directory
      const matchingPhotos = result.items.filter((item) =>
        item.name.startsWith(uid)
      ); // Filter files that start with the user.uid

      // Fetch download URLs and extract the index from the filenames
      const photoUrlsWithIndex = await Promise.all(
        matchingPhotos.map(async (photoRef) => {
          const downloadUrl = await getDownloadURL(photoRef); // Get the download URL
          const metadata = await getMetadata(photoRef);
          const fileName = photoRef.name; // Get the filename (e.g., "1ljbBLnRJiVI39n5HrqUCZd5Mp12_5")
          const index = parseInt(fileName.split("_").pop(), 10); // Extract the index from the filename
          const type = metadata.contentType.startsWith("image") ? "image" : "video";
          return { downloadUrl, index, type }; // Return the photo URL along with its index
        })
      );

      setPhotos(photoUrlsWithIndex); // Update the state with the ordered photos
    } catch (error) {
      console.error("Error listing or fetching photos:", error.message);
    }
  };
  const [enable, setEnable] = useState(false);
  const image = JSON.parse(sessionStorage.getItem("gift"));
  const [gift, setGift] = useState("invisible");
  const free = sessionStorage.getItem("free")
  const sendGift = async () => {
    setGift("animate-zoomOut visible");
    setTimeout(() => setGift("invisible"), 1500);
    setshow(true);
    const messagesRef = dataref(database, `alerts/`);
    await push(messagesRef, {
      content: `${user.name} sent you ${image.name}`,
      type: "gift",
      sender: session.user.id,
      receiver: id,
      gift_id: image.id,
      created_at: Date.now(),
      isRead: false
    });
  };
  const start = async () => {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        creator: session.user.id, // Amount in cents
        receiver: id,
      }),
    });
    const chatId = await response.json()
    if (!receiver.free) {
      const messagesRef = dataref(database, `messages/${chatId.id}/`);
      await push(messagesRef, {
        content: gifthist,
        type: "gift",
        author: user.uid,
        created_at: Date.now(),
        updated_at: null,
        is_edited: false,
        status: MSG_SENT,
      });
    }

    if (!response.ok) {
      throw new Error(
        `Failed to create Stripe Checkout session: ${response.statusText}`
      );
    }
    router.push(`/chat/${chatId.id}`);
  };

  const interested = () => {
    const opt = sessionStorage.getItem("interested");
    switch (opt) {
      case "0":
        return "I'm interested in Men";
      case "1":
        return "I'm interested in Women";
      case "2":
        return "I'm interested in Both Men & Women";
    }
  }

  const hope = () => {
    const opt = sessionStorage.getItem("hope");
    switch (opt) {
      case "0":
        return "Love ❤️";
      case "1":
        return "Fun 🎉";
      case "2":
        return "Mentor 🤝";
      case "3":
        return "Friend 🫂";
    }
  }

  return (
    photos.length > 0 && (
      <div className="flex flex-col mx-auto w-full bg-white max-w-[530px] h-full">
        <div className="flex flex-shrink-0 flex-col px-4 pt-[4vh] pb-4 w-full bg-white border-b border-zinc-200">
          <div className="flex gap-10 justify-between items-center w-full">
            <IconButton
              src="/assets/svgs/reply_active.svg"
              alt="Menu"
              onClick={() => router.back()}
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

        <div className="flex flex-grow overflow-hidden flex-col w-full overflow-y-scroll h-[73vh]">
          <div className="z-10 h-full flex relative flex-col w-full">
            {
              photos[0].type == "image" ? (
                <img
                  loading="lazy"
                  src={photos[0].downloadUrl}
                  alt="profile"
                  className="w-full object-cover cursor-pointer"
                />
              ) : (
                <video
                  src={photos[0].downloadUrl}
                  className="w-full object-cover cursor-pointer"
                  autoPlay
                  loop
                  muted
                  playsInline
                />
              )
            }
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/25 to-transparent"></div>
            <div className="flex absolute right-0 bottom-0 -left-px z-0 gap-4 items-start p-6 max-w-[460px]">
              <div className="flex flex-col flex-1 shrink ml-0 w-full basis-0 min-w-[240px]">
                <div className="flex items-center self-stretch my-auto">
                  <div className="flex  z-0 gap-4 items-start p-6 ">
                    <div className="flex flex-col flex-1 shrink w-full basis-0">
                      {online ? (
                        <div className="flex justify-center items-center self-start px-1.5 text-sm font-medium tracking-normal leading-none text-white whitespace-nowrap bg-emerald-600 min-h-[24px] rounded-[800px]">
                          <div className="flex items-center self-stretch my-auto">
                            <img
                              loading="lazy"
                              src="/assets/svgs/online.svg"
                              alt="Online status indicator"
                              className="object-contain shrink-0 self-stretch my-auto w-3 aspect-square"
                            />
                            <div className="gap-2.5 self-stretch px-1 my-auto">
                              Online
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex justify-center items-center self-start px-1.5 text-sm font-medium tracking-normal leading-none text-white whitespace-nowrap bg-red-600 min-h-[24px] rounded-[800px]">
                          <div className="flex items-center self-stretch my-auto">
                            <img
                              loading="lazy"
                              src="/assets/svgs/online.svg"
                              alt="Online status indicator"
                              className="object-contain shrink-0 self-stretch my-auto w-3 aspect-square"
                            />
                            <div className="gap-2.5 self-stretch px-1 my-auto">
                              Offline
                            </div>
                          </div>
                        </div>
                      )}
                      <div className="flex flex-col mt-2 w-full">
                        <div className="flex gap-1 items-start w-full text-3xl font-semibold tracking-tighter leading-none text-white">
                          <div>{sessionStorage.getItem("name")}</div>
                          <div>-</div>
                          <div>
                            {new Date().getFullYear() - Number(birthday.year)}
                          </div>
                        </div>
                        <div className="flex gap-2 flex-wrap items-start mt-2 text-sm tracking-normal whitespace-nowrap">
                          {interests &&
                            interests.map((item, index) => (
                              <InterestTag
                                key={index}
                                emoji={item.emoji}
                                label={item.name}
                              />
                            ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <section className="flex flex-col px-6 py-3 w-full bg-white">
            <div className="mt-2">
              <ProfileSection
                title="Gender"
                content={
                  sessionStorage.getItem("gender") == true ? "Male" : "Female"
                }
              />
            </div>
          </section>
          {photos.length > 5 && (
            photos[5].type == "image" ? (
              <img
                loading="lazy"
                src={photos[5].downloadUrl}
                alt="profile"
                className="w-full object-cover cursor-pointer"
              />
            ) : (
              <video
                src={photos[5].downloadUrl}
                className="w-full object-cover cursor-pointer"
                autoPlay
                loop
                muted
                playsInline
              />
            )
          )}
          <section className="flex flex-col px-6 py-3 w-full bg-white">
            <div className="mt-3">
              <ProfileSection
                title="Birthday"
                content={
                  birthday.day + "/" + birthday.month + "/" + birthday.year
                }
              />
            </div>
          </section>

          {photos.length > 1 && (
            photos[1].type == "image" ? (
              <img
                loading="lazy"
                src={photos[1].downloadUrl}
                alt="profile"
                className="w-full object-cover cursor-pointer"
              />
            ) : (
              <video
                src={photos[1].downloadUrl}
                className="w-full object-cover cursor-pointer"
                autoPlay
                loop
                muted
                playsInline
              />
            )
          )}

          <div className="flex flex-col px-6 py-6 w-full">
            <div className="text-2xl font-semibold tracking-tight leading-none text-black">
              About Me
            </div>
            <div className="mt-2 text-lg tracking-normal leading-6 text-gray-600">
              {sessionStorage.getItem("description")}
            </div>
          </div>

          {photos.length > 2 && (
            photos[2].type == "image" ? (
              <img
                loading="lazy"
                src={photos[2].downloadUrl}
                alt="profile"
                className="w-full object-cover cursor-pointer"
              />
            ) : (
              <video
                src={photos[2].downloadUrl}
                className="w-full object-cover cursor-pointer"
                autoPlay
                loop
                muted
                playsInline
              />
            )
          )}

          <div className="flex flex-col px-6 pb-4 w-full">
            <div className="mt-6">
              <ProfileSection
                title="Interested In"
                content={interested()}
              />
            </div>
          </div>
          {photos.length > 4 && (
            photos[4].type == "image" ? (
              <img
                loading="lazy"
                src={photos[4].downloadUrl}
                alt="profile"
                className="w-full object-cover cursor-pointer"
              />
            ) : (
              <video
                src={photos[4].downloadUrl}
                className="w-full object-cover cursor-pointer"
                autoPlay
                loop
                muted
                playsInline
              />
            )
          )}
          <div className="flex flex-col px-6 pb-4 w-full">
            <div className="mt-6">
              <ProfileSection
                title="Hoping to find"
                content={hope()}
              />
            </div>
          </div>
          <div
            className={`absolute ${gift} z-30 inset-0 flex justify-center items-center`}
          >
            <img src={image && image.avatar} className="w-[20vh]" />
          </div>
          {photos.length > 3 && (
            photos[3].type == "image" ? (
              <img
                loading="lazy"
                src={photos[3].downloadUrl}
                alt="profile"
                className="w-full object-cover cursor-pointer"
              />
            ) : (
              <video
                src={photos[3].downloadUrl}
                className="w-full object-cover cursor-pointer"
                autoPlay
                loop
                muted
                playsInline
              />
            )
          )}
          <div className="flex gap-4 items-start px-4 pt-2 pb-6 w-full text-base font-medium tracking-normal leading-none text-white whitespace-nowrap">
            {user && user.role == 0 ? (
              <>
                {
                  (enable || free == "true") ? (
                    <ActionButton
                      icon="/assets/svgs/chat_enable.svg"
                      label="Chat"
                      variant="Enable"
                      onClick={() => start()}
                    />
                  ) : (
                    <ActionButton
                      icon="/assets/svgs/chat_lock.svg"
                      label="Chat"
                      variant="secondary"
                      onClick={() => {
                        image ? sendGift() : router.push(`/gift/store`);
                        sessionStorage.setItem("receiver", id);
                      }}
                    />
                  )
                }
                <ActionButton
                  icon="/assets/svgs/gift.svg"
                  label="Send Gift"
                  variant="primary"
                  onClick={() => {
                    image ? sendGift() : router.push(`/gift/store`);
                    sessionStorage.setItem("receiver", id);
                  }}
                />
              </>
            ) : (
              <ActionButton
                icon="/assets/svgs/chat_enable.svg"
                label="Chat"
                variant="Enable"
                onClick={() => start()}
              />
            )}
          </div>
        </div>
        <Modal
          isOpen={show}
          overlayClassName="animate-slideUp"
          noCloseButton={true}
          animationDuration={3000}
          onClose={onClose}
        >
          <div className="flex flex-col px-6 pt-10 max-w-[60vh]">
            <div className="flex flex-col w-full">
              <div className="flex relative gap-2.5 justify-center items-start w-20 h-20 bg-white border-white border-dashed border-[3px] min-h-[80px] rounded-[999px]">
                {
                  photos[0].type == "image" ? (
                    <img
                      loading="lazy"
                      src={photos[0].downloadUrl}
                      alt="profile"
                      className="object-contain z-0 shrink-0 my-auto w-20 aspect-square rounded-[999px]"
                    />
                  ) : (
                    <video
                      src={photos[0].downloadUrl}
                      className="object-contain z-0 shrink-0 my-auto w-20 aspect-square rounded-[999px]"
                      autoPlay
                      loop
                      muted
                      playsInline
                    />
                  )
                }
                <div className="flex absolute right-0 bottom-0 z-0 gap-2.5 items-center self-start p-1.5 w-6">
                  <div className="flex self-stretch my-auto w-3 h-3 bg-emerald-500 rounded-full border-4 border-white border-solid min-h-[12px]" />
                </div>
              </div>
              <div className="flex flex-col mt-6 w-full">
                <div className="text-3xl font-semibold tracking-tighter leading-none text-black">
                  Gift Sent, Chat Unlocked
                </div>
                <div className="mt-2 text-lg tracking-normal leading-6 text-gray-600">
                  Your gift has been successfully sent! You can now chat with
                  the this person. If they don't respond within 30 minutes,
                  don't worry your coins will be refunded to you balance.
                </div>
              </div>
            </div>
            <div
              role="button"
              tabIndex={0}
              className="flex items-center mt-4 w-full text-lg font-medium tracking-tight leading-none text-gray-600 bg-white min-h-[52px]"
            >
              <div
                className={`flex flex-1 shrink items-center self-stretch my-auto w-full basis-0 min-w-[240px]`}
              >
                <input
                  type="checkbox"
                  id="checkbox"
                  checked={isChecked}
                  onChange={handleCheckboxChange}
                  className={`${isChecked ? "text-indigo-600" : ""
                    } form-checkbox h-5 w-5 border-gray-300 rounded focus:ring-blue-500`}
                />
                <label htmlFor="checkbox" className="ml-2 text-gray-700">
                  Don't show this again
                </label>
              </div>
            </div>
            <div className="flex gap-4 items-start mt-4 w-full text-base">
              <ActionButton
                label="Chat Later"
                variant="normal"
                onClick={() => onClose()}
              />
              <ActionButton
                label="Chat Now"
                variant="primary"
                onClick={() => Chat()}
              />
            </div>
          </div>
        </Modal>
        {/* <div className="flex-shrink-0">
          <MenuBar />
        </div> */}
      </div>
    )
  );
}

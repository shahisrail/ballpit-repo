"use client";
import React, { useState, useEffect } from "react";
import InterestTag from "../../components/InterestTag";
import Modal from "@/app/components/Modal";
import { useParams, useRouter } from "next/navigation";
import { getDownloadURL, ref } from "firebase/storage";
import { storage, database } from "@/app/config/firebase";
import { ref as dataref, onValue, push } from "firebase/database";
import ActionButton from "@/app/components/ActionButton";
import { useSession } from "next-auth/react";
import { useAuth } from "@/app/contexts/AuthProvider";
import { MSG_SENT, useChat } from "@/app/contexts/ChatProvider";
import { Spinner } from "@/app/components/Spinner";
import Avatar from "@/app/components/Avatar";

export default function Detail() {
	const router = useRouter();
	const { id } = useParams();
	const [show, setshow] = useState(false);
	const [loading, setLoading] = useState(true);
	const onClose = () => {
		setshow(false);
	};

	const { user } = useAuth();
	const [imageUrls, setImageUrl] = useState({}); // To store image URLs
	const [receiver, setReceiver] = useState();
	const [online, setOnline] = useState();
	const { data: session } = useSession();

	const { sendMessage, setChatId } = useChat();

	useEffect(() => {
		const fetchUserData = async () => {
			try {
				const response = await fetch(`/api/users?id=${id}`, {
					method: "GET",
					headers: {
						"Content-Type": "application/json",
					},
				});
				if (!response.ok) {
					throw new Error("Network response was not ok");
				}
				const data = await response.json(); // Read the response body once
				setReceiver(data);
			} catch (error) {
				console.error("Error fetching interests:", error); // Handle errors
			}
		};

		fetchUserData();
	}, []);

	useEffect(() => {
		if (receiver) {
			const onlineRef = dataref(database, `online/${id}`);
			onValue(onlineRef, (snapshot) => {
				setOnline(snapshot.val());
			});
			setLoading(false);
		}
	}, [receiver]);

	// const [senderImage, setSenderImage] = useState();
	// const [type, setType] = useState();
	// useEffect(() => {
	//   setLoading(false);
	//   setSenderImage(user.uid);
	// }, [receiver]);

	const more = () => {
		sessionStorage.setItem("name", receiver.name);
		sessionStorage.setItem("birthday", JSON.stringify(receiver.birthday));
		sessionStorage.setItem(
			"interests",
			JSON.stringify(Array.from(receiver.interests))
		);
		sessionStorage.setItem("free", receiver.free);
		sessionStorage.setItem("gender", receiver.gender);
		sessionStorage.setItem("description", receiver.description);
		sessionStorage.setItem("interested", receiver.interested);
		sessionStorage.setItem("hope", receiver.hope);
		router.push(`/detail/${id}/more`);
	};

	const [isChecked, setIsChecked] = useState(false);

	const handleCheckboxChange = () => {
		setIsChecked(!isChecked); // Toggle checkbox state
	};

	const Chat = () => {
		setshow(false);
		setEnable(true);
	};
	const [enable, setEnable] = useState(false);
	const image = JSON.parse(sessionStorage.getItem("gift"));
	const [gift, setGift] = useState("invisible");
	const [gifthist, setGiftHist] = useState();
	const [sendingGift, setSendingGift] = useState(false);

	const sendGift = async () => {
		setGift("animate-zoomOut visible");
		setTimeout(() => setGift("invisible"), 1500);
		setshow(true);
		const messagesRef = dataref(database, `alerts/`);
		await push(messagesRef, {
			content: `${user.name} sent you ${image.name}`,
			type: "gift",
			sender: session.user.id,
			sender_name: user.name,
			sender_avatar: user.uid,
			receiver: id,
			gift_id: image.id,
			gift_image: image.url,
			gift_name: image.name,
			created_at: Date.now(),
			isRead: false,
		});
		setGiftHist(image.url);
		sessionStorage.clear();
	};

	const start = async () => {
		try {
			const response = await fetch("/api/chat", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					creator: session.user.id,
					receiver: id,
				}),
			});

			const chatData = await response.json();
			console.log("Chat ID received: ", chatData.id);

			if (!chatData.id) {
				throw new Error("Chat ID not received!");
			}

			// ✅ Store chatId in localStorage for persistence
			localStorage.setItem("chatId", chatData.id);

			// ✅ Update React state
			setChatId(chatData.id);

			// ✅ Ensure chatId is updated before sending messages
			await new Promise((resolve) => setTimeout(resolve, 1000));

			// ✅ Check if receiver is not free and user is role 0
			if (!receiver.free && user.role == 0) {
				try {
					setSendingGift(true);

					await sendMessage(
						{
							type: "gift",
							url: gifthist,
						},
						"gift"
					);
				} catch (e) {
					console.error("Error sending message:", e);
				} finally {
					setSendingGift(false);
				}
			}

			// ✅ Ensure response is successful before navigating
			if (!response.ok) {
				throw new Error(`Failed to create chat session: ${response.statusText}`);
			}

			router.push(`/chat/${chatData.id}`);
		} catch (e) {
			console.error("Error in start function:", e);
		}
	};

	// ✅ **Restore chatId on page reload**
	useEffect(() => {
		const storedChatId = localStorage.getItem("chatId");
		if (storedChatId) {
			setChatId(storedChatId); // Restore chatId from localStorage
		}
	}, []);

	if (loading) {
		return <Spinner />;
	}
	return (
		receiver && (
			<div className="flex flex-col mx-auto w-full bg-white max-w-[530px] h-full">
				<div className="flex flex-shrink-0 flex-col px-4 pt-[4vh] pb-4 w-full bg-white border-b border-zinc-200">
					<div className="flex gap-10 justify-between items-center w-full">
						<div className="flex gap-2.5 justify-center items-center self-stretch px-2 my-auto w-10 h-10 bg-white min-h-[40px]">
							<button>
								<img
									loading="lazy"
									src="/assets/svgs/reply.svg"
									alt=""
									className="object-contain self-stretch my-auto w-6 aspect-square"
									onClick={() => {
										router.back();
									}}
								/>
							</button>
						</div>
						<div className="self-stretch my-auto text-xl font-medium tracking-tight leading-tight text-center text-black">
							Details
						</div>
						<div className="flex gap-2.5 justify-center items-center self-stretch px-2 my-auto w-10 h-10 bg-white rounded-2xl min-h-[40px] rotate-[3.141592653589793rad]">
							<button>
								<img
									loading="lazy"
									src="/assets/svgs/close.svg"
									alt=""
									className="object-contain self-stretch my-auto w-6 aspect-square"
									onClick={() => {
										router.push("/swipe");
									}}
								/>
							</button>
						</div>
					</div>
				</div>
				<div className="flex-grow flex overflow-hidden flex-col flex-1 w-full">
					<div className="z-10 h-full flex relative flex-col w-full">
						<div className={`${gift} z-30 mt-[13vh] justify-items-center`}>
							<img src={image && image.url} className="w-[24vh]" />
						</div>
						<Avatar
							src={receiver.uid}
							className="absolute w-full h-full object-cover cursor-pointer"
						/>
						{/* <img
            loading="lazy"
            src={imageUrls}
            alt="profile"
            className="absolute w-full h-full object-cover cursor-pointer"
          /> */}
						<div className="absolute inset-0 bg-gradient-to-t from-gray-900/25 to-transparent"></div>
						<button
							className="bg-emerald-600 rounded-xl w-32 absolute top-3 right-3 text-white"
							onClick={() => more()}>
							Show More
						</button>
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
														<div className="gap-2.5 self-stretch px-1 my-auto">Online</div>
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
														<div className="gap-2.5 self-stretch px-1 my-auto">Offline</div>
													</div>
												</div>
											)}
											<div className="flex flex-col mt-2 w-full">
												<div className="flex gap-1 items-start w-full text-3xl font-semibold tracking-tighter leading-none text-white">
													<div>{receiver && receiver.name}</div>
													<div>-</div>
													<div>
														{receiver && receiver.birthday
															? new Date().getFullYear() - parseInt(receiver.birthday.year, 10)
															: "N/A"}
													</div>
												</div>
												<div className="flex gap-2 flex-wrap items-start mt-2 text-sm tracking-normal whitespace-nowrap">
													{receiver &&
														receiver.interests.map((item, index) => (
															<InterestTag key={index} emoji={item.emoji} label={item.name} />
														))}
												</div>
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
				<div className="flex-shrink-0 flex gap-4 items-start px-4 pt-6 pb-6 w-full text-base font-medium tracking-normal leading-none text-white border-t border-zinc-200">
					<div className="flex flex-1 shrink gap-4 items-center w-full basis-0 min-w-[240px]">
						{user && receiver && user.role == 0 ? (
							<>
								{enable || receiver.free ? (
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
											if (!sendingGift) {
												image ? sendGift() : router.push(`/gift/store`);
												sessionStorage.setItem("receiver", id);
											}
										}}
									/>
								)}
								<ActionButton
									icon="/assets/svgs/gift.svg"
									label={sendingGift ? "Sending..." : "Send Gift"}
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
					onClose={onClose}>
					<div className="flex flex-col px-6 pt-10 max-w-[60vh]">
						<div className="flex flex-col w-full">
							<div className="flex relative gap-2.5 justify-center items-start w-20 h-20 bg-white border-white border-dashed border-[3px] min-h-[80px] rounded-[999px]">
								{/* <img
                loading="lazy"
                src={imageUrls}
                alt="User profile"
                className="object-contain z-0 shrink-0 my-auto w-20 aspect-square rounded-[999px]"
              /> */}
								<Avatar
									src={receiver && receiver.uid}
									className="border-solid border-[0.5px] border-Grey-500 object-contain z-0 shrink-0 my-auto w-20 aspect-square rounded-[999px]"
								/>
								<div className="flex absolute right-0 bottom-0 z-0 gap-2.5 items-center self-start p-1.5 w-6">
									<div
										className={`flex self-stretch my-auto w-3 h-3 ${
											online ? "bg-emerald-600" : "bg-red-600"
										} rounded-full border-4 border-white border-solid min-h-[12px]`}
									/>
								</div>
							</div>
							<div className="flex flex-col mt-6 w-full">
								<div className="text-3xl font-semibold tracking-tighter leading-none text-black">
									Gift Sent, Chat Unlocked
								</div>
								<div className="mt-2 text-lg tracking-normal leading-6 text-gray-600">
									Your gift has been successfully sent! You can now chat with the this
									person. If they don't respond within 30 minutes, don't worry your coins
									will be refunded to you balance.
								</div>
							</div>
						</div>
						<div
							role="button"
							tabIndex={0}
							className="flex items-center mt-4 w-full text-lg font-medium tracking-tight leading-none text-gray-600 bg-white min-h-[52px]">
							<div
								className={`flex flex-1 shrink items-center self-stretch my-auto w-full basis-0 min-w-[240px]`}>
								<input
									type="checkbox"
									id="checkbox"
									checked={isChecked}
									onChange={handleCheckboxChange}
									className={`${
										isChecked ? "text-indigo-600" : ""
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
			</div>
		)
	);
}

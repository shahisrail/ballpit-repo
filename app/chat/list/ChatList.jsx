"use client";
import MenuBar from "@/app/components/MenuBar";
import moment from "moment";
import Header from "@/app/components/Header";
import StoryAvatar from "../common/StoryAvatar";
import { useRouter } from "next/navigation";
import { useChat } from "@/app/contexts/ChatProvider";
import { Spinner } from "@/app/components/Spinner";
import { useEffect, useState } from "react";

const ChatListItem = ({
	name,
	avatar,
	myAvatar,
	status,
	lastMessage,
	unreadCount,
	time,
	onClick,
	isAI,
}) => {
	console.log("my Avatar here: ", myAvatar, name);
	console.log("Avatar : ", avatar, name);

	return (
		<div
			className="flex w-full mb-4 items-center cursor-pointer transition-all hover:bg-gray-50 p-2 rounded-lg"
			onClick={onClick}>
			<div className="h-16 w-16 flex-shrink-0">
				{avatar.type === "image" ? (
					<img
						loading="lazy"
						src={avatar.downloadURL || "/assets/images/temp.jfif"}
						alt="Avatar"
						className="rounded-full w-full h-full object-cover border-solid border-[0.5px] border-Grey-500"
					/>
				) : avatar.type === "video" ? (
					<video
						src={avatar.url}
						className="rounded-full w-full h-full object-cover border-solid border-[0.5px] border-Grey-500"
						autoPlay
						loop
						muted
						playsInline
					/>
				) : (
					<img
						loading="lazy"
						src={avatar}
						alt="Avatar"
						className="rounded-full w-full h-full object-cover border-solid border-[0.5px] border-Grey-500"
					/>
				)}
				{/* <img src={avatar} className="rounded-full w-full h-full object-cover" /> */}
			</div>
			<div className="flex flex-grow flex-col ml-4">
				<div className="flex w-full justify-between items-center">
					<h1 className="text-[16px] font-medium">{name}</h1>
					<p className="text-Primary-500 text-[12px]">
						{moment(time).format("HH:mm")}
					</p>
				</div>
				<div className="flex w-full justify-between items-center">
					<div className="flex items-center">
						{/* {isAI && (
              <img
                className="h-4 w-4 mr-1.5"
                src="/assets/svgs/ai-persona.svg"
              />
            )} */}
						<p className="text-[14px] text-gray-600 truncate max-w-[300px]">
							{lastMessage || "No message"}
						</p>
					</div>
					{unreadCount > 0 && (
						<span className="text-white bg-Primary-500 text-[12px] rounded-full h-5 min-w-5 flex items-center justify-center px-[6px]">
							{unreadCount}
						</span>
					)}
				</div>
			</div>
		</div>
	);
};

const ChatList = ({ chatList, stories, myAvatar }) => {
	const router = useRouter();
	// console.log("my avattar: ", myAvatar);
	console.log("chat listtt: ", chatList, myAvatar);

	const { setUrl, setRecipientName } = useChat();
	return (
		<div className="flex flex-col h-full bg-white">
			<Header text="Chat" className="relative flex-shrink-0" />
			<div className="w-full p-4 flex overflow-x-auto scrollbar-hide">
				<div className="flex space-x-4 items-center">
					{/* Your Story */}
					<div
						className="flex-shrink-0 flex flex-col items-center cursor-pointer"
						onClick={() => router.push("/chat/story/post")}>
						<div className="relative w-16 aspect-square">
							<img
								className="rounded-full absolute inset-0 h-16 w-16 object-cover object-center"
								src={myAvatar?.downloadURL}
								alt="Your Story Avatar"
							/>
							<div className="bg-Primary-500 absolute bottom-0 right-0 h-5 w-5 bg-primary-500 rounded-full border-2 border-white flex items-center justify-center">
								<img src="/assets/svgs/plus.svg" className="w-3 h-3" alt="Add" />
							</div>
						</div>
						<span className="text-xs mt-2 text-center truncate w-full">
							Your Story
						</span>
					</div>

					{/* Story Items */}
					{stories.map((item) => (
						<div
							key={item.id}
							className="flex-shrink-0 flex flex-col items-center cursor-pointer">
							<div className="relative w-16 aspect-square">
								<StoryAvatar
									imageUrl={item.avatar.downloadURL}
									steps={item.steps}
									currentStep={item.currentStep}
									onClick={() => {
										router.push(`/chat/story/${item.id}`);
									}}
									className="rounded-full absolute inset-0 object-cover object-center"
								/>
							</div>
							<span className="text-xs mt-2 truncate w-full text-center">
								{item.name}
							</span>
						</div>
					))}
				</div>
			</div>

			<div className="flex-grow overflow-auto">
				<hr className="border-gray-100" />
				<div className="p-4">
					{chatList.map((item) => (
						<ChatListItem
							key={item.id}
							onClick={() => {
								setRecipientName(item.name);
								setUrl(item.id);
								router.push(`/chat/${item.id}`);
							}}
							avatar={item.avatar}
							name={item.name}
							status={item.status}
							lastMessage={item.lastMessage}
							unreadCount={item.unreadCount}
							time={item.time}
							isAI={item.isAI}
						/>
					))}
				</div>
			</div>
			<MenuBar />
		</div>
	);
};

export default ChatList;

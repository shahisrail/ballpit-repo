"use client";

import useChatList from "@/app/hooks/useChatList";
import ChatList from "./ChatList";
import NoChats from "./NoChats";
import { useAuth } from "@/app/contexts/AuthProvider";
import { Spinner } from "@/app/components/Spinner";
import { useState, useEffect } from "react";

const ChatHome = () => {
	const { user } = useAuth();
	const { chats, loading, stories } = useChatList(user?.uid, user);

	const [creatorAvatar, setCreatorAvatar] = useState(null);
	const [avatarLoading, setAvatarLoading] = useState(true);

	useEffect(() => {
		if (!user?.uid) return;
		let active = true;

		(async () => {
			try {
				const res = await fetch(`/api/avatar?id=${user?.uid}`);
				if (!res.ok) throw new Error(`Avatar fetch failed: ${res.status}`);
				const { avatar } = await res.json();
				console.log("avatarr: ", avatar);
				if (active) {
					setCreatorAvatar(avatar || null);
				}
			} catch (err) {
				console.error("Error fetching avatar:", err);
				if (active) {
					setCreatorAvatar(null);
				}
			} finally {
				active && setAvatarLoading(false);
			}
		})();

		return () => {
			active = false;
		};
	}, [user?.uid]);

	if (loading) {
		return <Spinner />;
	}

	return (
		<>
			{chats.length > 0 ? (
				<ChatList chatList={chats} stories={stories} myAvatar={creatorAvatar} />
			) : (
				<NoChats />
			)}
		</>
	);
};

export default ChatHome;

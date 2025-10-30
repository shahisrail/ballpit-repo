"use client";

import { useState, useEffect } from "react";
import { MenuItem } from "./MenuItem";
import { useRouter } from "next/navigation";
import { useAuth } from "../contexts/AuthProvider";
import { Spinner } from "../components/Spinner";

const menuItems = [
	{
		icon: "/assets/svgs/profile_setting.svg",
		title: "Profile Settings",
		description: "Manage how you are seen publicly",
		order: 1,
		hasArrow: true,
	},
	{
		icon: "/assets/svgs/coin_balance.svg",
		title: "Coin Balance",
		description: "View & Top-up your coin balance",
		order: 2,
		hasArrow: true,
	},
	{
		icon: "/assets/svgs/earnings.svg",
		title: "Earnings",
		description: "View & withdraw your earnings",
		order: 3,
		hasArrow: true,
	},
	{
		icon: "/assets/svgs/ai-chat.svg",
		title: "AI Persona",
		description: "Customize your AI Persona",
		order: 4,
		hasArrow: true,
	},
	{
		icon: "/assets/svgs/ai-chat.svg",
		title: "Instant Chat",
		description: "Generate an instant chat link",
		order: 5,
		hasArrow: true,
	},
	{
		icon: "/assets/svgs/policy.svg",
		title: "Privacy Policy",
		description: "Read our Privacy Policy",
		order: 6,
		hasArrow: true,
	},
	{
		icon: "/assets/svgs/logout.svg",
		title: "Log Out",
		description: "Sign out from this device",
		order: 7,
		titleColor: "text-orange-400",
	},
	{
		icon: "/assets/svgs/delete.svg",
		title: "Delete Account",
		description: "Delete your Ballpitt Account",
		order: 8,
		titleColor: "text-red-500",
	},
];

export function SettingsMenu({ data }) {
	const router = useRouter();
	const { user, loading } = useAuth();

	if (loading || !user) {
		return <Spinner />;
	}

	const [creatorAvatar, setCreatorAvatar] = useState(user?.photoURL || "");
	const [avatarLoading, setAvatarLoading] = useState(true);

	// fetch your stored avatars & pick the “main” one
	useEffect(() => {
		if (!user?.uid) return;
		const fetchDefaultPhotos = async (uid) => {
			try {
				const response = await fetch(`/api/avatar?all=1&id=${uid}`);
				if (!response.ok) throw new Error("Failed to fetch avatars");
				const data = await response.json();
				// data.avatars is an array, data.main is the index
				setCreatorAvatar(data.avatars[data.main] || user.photoURL);
			} catch (err) {
				console.error("Error fetching avatar:", err);
				setCreatorAvatar(user.photoURL);
			} finally {
				setAvatarLoading(false);
			}
		};

		fetchDefaultPhotos(user.uid);
	}, [user.uid, user.photoURL]);

	// State for holding the generated “demo chat” link
	const [demoLink, setDemoLink] = useState("");
	const [creating, setCreating] = useState(false);
	const [error, setError] = useState("");

	// Helper: generate a random 5-digit integer as a string
	const generateGuestId = () => {
		const randomNum = Math.floor(10000 + Math.random() * 90000); // between 10000–99999
		return randomNum.toString();
	};

	// Helper: generate a random 5-digit integer as a string

	const handleClick = async (order) => {
		switch (order) {
			case 1:
				router.push("/profile/setting");
				break;
			case 2:
				router.push("/coins");
				break;
			case 3:
				router.push("/earnings");
				break;
			case 4:
				router.push("/persona");
				break;
			case 5: {
				// setError("");
				// setCreating(true);

				// // 1. Generate a guestId
				// const guestId = generateGuestId(); // e.g. "48392"
				// const demoChatPath = `/demo/chat/guest-${guestId}`;

				// const avatarToUse = avatarLoading ? user.photoURL : creatorAvatar;
				// try {
				//   console.log("user: ", user)
				//   // 2. POST to /api/demo/users?id=guest-<guestId> to register the demo user
				//   // 1) Grab the fields you want from your logged in user
				//   const creatorName = data?.name;   // e.g. “Ahmad Khan”
				//   const creatorPic = user.photoURL;      // a URL string
				//   console.log("creator pic: ", creatorPic);
				//   const creatorId = user.uid;           // your own uid
				//   const res = await fetch(`/api/demo/users?id=guest-${guestId}`, {
				//     method: "POST",
				//     headers: {
				//       "Content-Type": "application/json",
				//     },
				//     body: JSON.stringify({
				//       name: creatorName,
				//       demoId: `Guest ${guestId}`,
				//       avatar: avatarToUse,
				//       creatorId: user.uid,         // ← who spun up this demo user
				//       personaSetting: user.personaSetting,
				//     }),
				//   });

				//   if (!res.ok) {
				//     const body = await res.json();
				//     throw new Error(body.error || `HTTP ${res.status}`);
				//   }

				//   // 3. Now that the demo user exists in Firestore, we can show the link
				//   setDemoLink(demoChatPath);
				// } catch (e) {
				//   console.error("Failed to create demo user:", e);
				//   setError("Could not create demo user. Please try again.");
				// } finally {
				//   setCreating(false);
				// }
				// Build your instant-chat URL using the current user's UID:
				const link = `/instantChat/${user.uid}`;
				setDemoLink(link); // router.push("/instantChat")
				break;
			}
			case 6:
				router.push("/policy");
				break;
			case 7:
				router.push("/profile/logout");
				break;
			case 8:
				router.push("/profile/delete");
				break;
			default:
				break;
		}
	};

	return (
		<div
			className={`
        flex flex-col justify-center items-center px-6 pt-[2vh] mb-5 w-full
        ${user && user.role === 0 ? `border-t border-t-[#dedddd]` : ""}
        bg-white overflow-auto
      `}>
			<div className="flex flex-col w-full h-full overflow-y-auto">
				<div className="flex flex-col w-full">
					{menuItems.map((item, index) =>
						data.role == 1 ? (
							item.order !== 2 && (
								<MenuItem
									key={item.order}
									icon={item.icon}
									title={item.title}
									description={item.description}
									hasArrow={item.hasArrow}
									titleColor={item.titleColor}
									className={`${index > 0 ? "mt-[2vh]" : ""}`}
									onClick={() => handleClick(item.order)}
								/>
							)
						) : item.order !== 3 && item.order !== 4 && item.order !== 5 ? (
							<MenuItem
								key={item.order}
								icon={item.icon}
								title={item.title}
								description={item.description}
								hasArrow={item.hasArrow}
								titleColor={item.titleColor}
								className={`${index > 0 ? "mt-[2vh]" : ""}`}
								onClick={() => handleClick(item.order)}
							/>
						) : null
					)}

					{creating && (
						<div className="mt-[2vh] px-4 py-2 bg-yellow-100 rounded-md text-center w-full">
							<p className="text-sm text-yellow-800">Creating demo user…</p>
						</div>
					)}

					{error && (
						<div className="mt-[2vh] px-4 py-2 bg-red-100 rounded-md text-center w-full">
							<p className="text-sm text-red-800">{error}</p>
						</div>
					)}

					{/* If the “Demo Chat” button succeeded, demoLink will be non-empty */}
					{demoLink && (
						<div className="mt-[2vh] px-4 py-2 bg-gray-100 rounded-md text-center w-full">
							<p className="text-sm text-gray-700 mb-1">Your Instant Chat Link:</p>
							<a
								href={`${demoLink}`}
								target="_blank"
								rel="noopener noreferrer"
								className="text-blue-600 underline break-words">
								{`${demoLink}`}
							</a>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}

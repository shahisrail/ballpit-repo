"use client";
import * as React from "react";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import InterestTag from "../../components/InterestTag";
import OnlineStatus from "./OnlineStatus";
import Header from "@/app/components/Header";
import Avatar from "@/app/components/AvatarPreview";
import { Spinner } from "@/app/components/Spinner";

function ProfileView() {
	const { data: session } = useSession(); // Get session data
	// const [imageUrl, setImageUrl] = useState(null);
	const [age, setAge] = useState(0);
	const [userData, setUserData] = useState(null); // State to store user data
	const [error, setError] = useState(null); // State for error handling
	const [loading, setLoading] = useState(true);
	const router = useRouter();

	const [mediaType, setMediaType] = useState(null); // State to store the media type (image or video)
	const [mediaUrl, setMediaUrl] = useState(null); // State to store the media URL

	// Fetch user data from the API
	const fetchUserData = async (userId) => {
		try {
			const response = await fetch(`/api/users?id=${userId}`, {
				method: "GET",
			});

			if (!response.ok) {
				throw new Error("Failed to fetch user data");
			}

			const data = await response.json(); // Parse the JSON response
			// const imageRef = ref(storage, `profileimages/${data.main}`);
			setAge(new Date().getFullYear() - Number(data.birthday.year));
			setUserData(data); // Set user data in state
			// setImageUrl(data.main);

			const avatarresponse = await fetch(`/api/avatar?id=${userId}`, {
				method: "GET",
				headers: {
					"Content-Type": "application/json",
				},
			});
			if (!avatarresponse.ok) {
				throw new Error("Network response was not ok");
			}
			const avatar = await avatarresponse.json();

			setMediaUrl(avatar.downloadURL); // Set the media URL
			setMediaType(avatar.type);

			setLoading(false);
			setError(null); // Clear any errors
		} catch (err) {
			console.error("Error fetching user data:", err.message);
			setError(err.message); // Set error in state'
			setLoading(false);
		}
	};

	// UseEffect to fetch user data when the session exists
	useEffect(() => {
		if (session?.user?.id) {
			fetchUserData(session.user.id); // Fetch user data using session.user.id
		}
	}, [session]);

	// Show error message if there's an error
	if (error) {
		return <div className="text-red-500">Error: {error}</div>;
	}

	// Show a loading state while userData is being fetched
	if (loading) {
		return <Spinner />;
	}

	return (
		<div className="flex flex-col animate-slide-in-right w-full h-full bg-white font-semibold">
			{/* Header */}
			<Header close={true} text="My Profile" />

			{/* Profile Content */}
			<div className="relative w-full h-full">
				{/* Profile background image */}
				<div className="absolute top-0 left-0 w-full h-full">
					<div className="flex justify-end items-end py-2 px-2">
						<div className="flex justify-end items-end self-start px-1.5 text-sm font-medium tracking-normal leading-none text-white whitespace-nowrap bg-emerald-600 min-h-[24px] rounded-[800px]">
							<div className="flex items-center self-stretch my-auto">
								<img
									loading="lazy"
									src="/assets/svgs/online.svg"
									alt="Online status indicator"
									className="object-contain shrink-0 self-stretch my-auto w-3 aspect-square"
								/>
								<div className="gap-2.5 self-stretch px-1 my-auto">Show More</div>
							</div>
						</div>
					</div>

					<Avatar
						mediaType={mediaType}
						mediaUrl={mediaUrl}
						className="w-full h-full object-cover"
					/>
					<div className="absolute inset-0 bg-gradient-to-t from-gray-900/25 to-transparent"></div>
				</div>

				{/* Profile Information */}
				<div className="relative flex justify-center h-full">
					<div className="absolute flex flex-col w-[80%] h-full justify-between py-6">
						<div className="flex w-full justify-center"></div>
						<div className="flex w-full">
							<div className="flex flex-col mb-4 max-w-[420px]">
								<OnlineStatus />

								{/* User Name */}
								<div className="flex flex-col mt-2 w-full font-semibold text-white text-3xl">
									{userData?.name || "Guest"} - {age}
								</div>

								{/* User Interests */}
								<div className="flex flex-wrap gap-2 items-start mt-2 w-full text-sm tracking-normal whitespace-nowrap">
									{userData?.interests?.length > 0 ? (
										userData.interests.map((interest, index) => (
											<InterestTag
												key={index}
												emoji={interest.emoji || "🌟"} // Fallback emoji
												label={interest.name || "Unknown"} // Fallback label
												className="mr-2"
											/>
										))
									) : (
										<div className="text-gray-300">No interests added yet</div>
									)}
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

export default ProfileView;

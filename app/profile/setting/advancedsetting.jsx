"use client";
import React, { useState, useEffect } from "react";
import GiftGrid from "@/app/components/GiftGrid/giftgrid";
import { useAuth } from "../../contexts/AuthProvider";
import { Spinner } from "@/app/components/Spinner";
import { useSession } from "next-auth/react";

export default function AdvancedProfileSetting() {
	const [gift, setGift] = useState(true);
	const { user } = useAuth(); // User from AuthProvider
	const { data: session } = useSession();
	const [photos, setPhotos] = useState([]); // Initialize array with 6 null values
	const [loading, setLoading] = useState(true); // Track loading state
	const [error, setError] = useState(null); // Track errors
	const [check, setCheck] = useState(user.free);
	useEffect(() => {
		const fetchData = async () => {
			try {
				const response = await fetch(`/api/users?id=${session.user.id}`, {
					method: "GET",
					headers: {
						"Content-Type": "application/json",
					},
				});

				if (!response.ok) {
					throw new Error("Failed to fetch user data");
				}

				const userData = await response.json();
				const newPhotosArray = [];

				if (userData?.gift?.length) {
					userData.gift.forEach((gift) => {
						if (gift.no >= 0 && gift.no < 6) {
							newPhotosArray[gift.no] = {
								avatar: gift.url,
								name: gift.name,
								cost: gift.cost,
								id: gift.id,
							};
						}
					});
				}

				setPhotos(newPhotosArray);
				setLoading(false); // Mark loading as done after setting photos
			} catch (error) {
				console.error("Error fetching gift images:", error.message);
				setError("Failed to load data. Please try again.");
				setLoading(false); // Stop loading even if there's an error
			}
		};

		if (session?.user?.id) {
			fetchData();
		}
	}, [session]);

	// Show loading spinner while data is being fetched
	if (loading) {
		return <Spinner />;
	}

	// Show error message if there's an error
	if (error) {
		return <div className="text-red-500 text-center">{error}</div>;
	}
	const checked = () => {
		setGift(!gift);
		setCheck(!check);
		const response = fetch(`/api/users?id=${session.user.id}`, {
			method: "PUT",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				free: !check,
			}),
		});
	};
	return (
		<div className="w-full p-6 overflow-y-auto">
			<div className="flex w-full justify-between items-center">
				<div className="flex flex-col w-[85%]">
					<p>Free Chat</p>
					<p className="text-[1rem] text-gray-600">
						Allow people to send you a message without sending you a gift first?
					</p>
				</div>
				<label className="relative items-center cursor-pointer">
					<input
						type="checkbox"
						className="sr-only peer"
						checked={check}
						onChange={() => checked()}
					/>
					<div
						className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer 
                            peer-checked:after:translate-x-full peer-checked:after:border-white 
                            after:content-[''] after:absolute after:top-[2px] after:left-[2px] 
                            after:bg-white after:border-gray-300 after:border after:rounded-full 
                            after:h-5 after:w-5 after:transition-all peer-checked:bg-[#65c466]"></div>
				</label>
			</div>

			<div className="flex flex-col w-full mt-4">
				<div className="flex w-full items-center">
					<p>Gifts you Like</p>
					<p className="text-[1rem] text-gray-600 ml-2">
						({photos.filter((photo) => photo !== null).length} of 6 Selected)
					</p>
				</div>
				<p className="text-[1rem] text-gray-600">
					These gifts will be suggested to users who want to send you gifts. They
					will still have the freedom to send any type of gift they wish.
				</p>
			</div>

			<div className="w-full mt-4">
				<GiftGrid photos={photos} setPhotos={setPhotos} setLoading={setLoading} />
			</div>
		</div>
	);
}

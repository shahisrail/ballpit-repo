"use client";
import React, { useState, useEffect } from "react";
import Header from "@/app/components/Header";
import { useAuth } from "@/app/contexts/AuthProvider";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Spinner } from "@/app/components/Spinner";

export default function Likes() {
	const router = useRouter();
	const { user, updateUser } = useAuth(); // Access updateUser from context
	const { data: session } = useSession();
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [filteredGifts, setFilteredGifts] = useState([]); // State for filtered gifts

	// Fetch user data and filter gifts
	const fetchUserData = async () => {
		try {
			const response = await fetch("/api/gifts", {
				method: "GET",
			});

			if (!response.ok) {
				throw new Error("Failed to fetch user data");
			}

			const data = await response.json(); // Parse the JSON response
			setError(null); // Clear any errors

			// Filter gifts by excluding the user's gifts
			const userGiftIds = (user?.gift || []).map((gift) => gift.id); // Extract gift IDs from user.gift
			const filtered = data.filter((item) => !userGiftIds.includes(item.id)); // Exclude gifts in user.gift
			setFilteredGifts(filtered); // Update the filtered gifts state
			setLoading(false); // Mark loading as complete
		} catch (err) {
			console.error("Error fetching user data:", err.message);
			setError(err.message); // Set error in state
			setLoading(false);
		}
	};

	const selectGift = async (newGift) => {
		setLoading(true);

		// Step 1: Prepare the updated gifts array
		let prevGifts = user?.gift || []; // Ensure we have an array even if `user.gift` is undefined
		let updatedGifts = [...prevGifts];

		// Find if the slot (`no`) is already occupied, and replace the gift if it is
		const existingGiftIndex = updatedGifts.findIndex(
			(gift) => gift.no === newGift.no
		);
		if (existingGiftIndex !== -1) {
			updatedGifts[existingGiftIndex] = newGift; // Replace the existing gift in the same slot
		} else {
			updatedGifts.push(newGift); // Otherwise, add the new gift
		}

		// Step 2: Send the updated gifts to the server
		try {
			const response = await fetch(`/api/users?id=${session.user.id}`, {
				method: "PUT",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					gift: updatedGifts, // Send the updated gifts array to the backend
				}),
			});

			if (!response.ok) {
				throw new Error("Failed to update user's gifts");
			}
			const updatedUser = await response.json();

			// Step 3: Use updateUser from the context to update the local user
			if (updateUser) {
				updateUser({
					gift: updatedUser.gift, // Update the `gift` field in the user context
				});

				// Step 4: Navigate back to the settings page after the update
				router.push("/profile/setting");
			}
		} catch (error) {
			console.error("Error updating user gifts:", error.message);
		}
	};

	useEffect(() => {
		if (session?.user?.id) {
			fetchUserData();
		}
	}, [session]);

	if (loading) {
		return <Spinner />;
	}

	if (!user) {
		return null; // Return nothing if the user is not available
	}
	const shuffledGifts = filteredGifts.sort(() => Math.random() - 0.5);
	return (
		<>
			<Header text="Select Gift" />
			<div className="w-full p-6 overflow-y-auto">
				<div className="w-full grid grid-cols-3 gap-3 sm:gap-4 overflow-y-auto">
					{shuffledGifts.map((item, index) => {
						return (
							<div
								key={index}
								className="flex flex-col pl-1 hover:cursor-pointer hover:rounded-[20px] hover:border-2 hover:border-[#796bf7]"
								onClick={() => {
									// setLoading(true);
									selectGift({ id: item.id, no: Number(sessionStorage.getItem("no")) });
								}}>
								<img src={item.url} className="scale-[0.6]" />
								<p className="text-[17px] pl-2">{item.name}</p>
								<div className="flex mt-1 item-center">
									<img
										className="h-5 sm:h-6"
										alt="coin"
										src="/assets/images/coin_small.png"
									/>
									<p className="text-Primary-500 text-lg sm:text-lg ml-2">{item.cost}</p>
								</div>
							</div>
						);
					})}
				</div>
			</div>
		</>
	);
}

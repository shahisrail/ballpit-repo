"use client";
import * as React from "react";
import { useState, useEffect } from "react";
import { signOut, useSession } from "next-auth/react";
import MenuBar from "../components/MenuBar";
import { Content } from "./Content";
import { SettingsMenu } from "./SettingMenu";
import Header from "../components/Header";
import { Spinner } from "../components/Spinner";
import { useRouter } from "next/navigation";
import { useAuth } from "../contexts/AuthProvider";

export default function ProfileLayout() {
	const { data: session, status } = useSession(); // Get session data with next-auth
	const [userData, setUserData] = useState(null); // State to store user data
	const [error, setError] = useState(null); // State for error handling
	const [loading, setLoading] = useState(true); // Track loading state
	const router = useRouter();
	const { updateUser } = useAuth();

	if (status === "unauthenticated") {
		router.push("/auth/signin");
	}

	// Function to fetch user data using GET API
	const fetchUserData = async (userId) => {
		try {
			const response = await fetch(`/api/users?id=${userId}`, {
				method: "GET",
			});

			if (!response.ok) {
				throw new Error("Failed to fetch user data");
			}

			const data = await response.json(); // Parse the JSON response
			console.log("data user: ", data);

			setUserData(data); // Set user data in state
			updateUser(data);

			setError(null); // Clear any errors
		} catch (err) {
			console.error("Error fetching user data:", err.message);
			signOut({ redirect: true, callbackUrl: "/auth/signin" });
			setError(err.message); // Set error in state
		} finally {
			setLoading(false);
		}
	};

	// Fetch user data when the component mounts
	useEffect(() => {
		if (session?.user?.id) {
			console.log("Profile Setting!");
			sessionStorage.setItem("profilesetting_tab", "basic");
			fetchUserData(session.user.id); // Fetch user data using session.user.id
		}
	}, [session]);

	if (loading) {
		return <Spinner />;
	}

	if (error) {
		// Show error message if there's an error
		return <div>Error: {error}</div>;
	}

	return (
		<div className="flex flex-col h-full">
			{/* Header */}
			<Header text="Profile" className="relative" />

			{/* Body Section */}
			<div className="flex flex-col flex-grow overflow-hidden">
				{/* Fixed Content Section */}
				<div className="flex-shrink-0">
					<Content userData={userData} />
				</div>

				<hr />

				{/* Scrollable SettingsMenu Section */}
				<div className="flex-grow overflow-y-auto mt-2">
					<SettingsMenu data={userData} />
				</div>
			</div>

			{/* Fixed MenuBar Section */}
			<div className="flex-shrink-0">
				<MenuBar />
			</div>
		</div>
	);
}

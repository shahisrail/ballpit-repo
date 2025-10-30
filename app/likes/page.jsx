"use client";
import MenuBar from "../components/MenuBar";
import List from "../components/List";
import Header from "../components/Header";
import { Spinner } from "../components/Spinner";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useAuth } from "../contexts/AuthProvider";

function Likes() {
	const [user, setUser] = useState();
	const { data: session } = useSession();
	const { updateUser } = useAuth();

	useEffect(() => {
		const fetchData = async () => {
			const response = await fetch(`/api/users?id=${session.user.id}`, {
				method: "GET",
				headers: {
					"Content-Type": "application/json",
				},
			});
			let userData = await response.json();
			updateUser(userData);
			setUser(userData);
		};
		fetchData();
	}, []);

	return user ? (
		<div className="flex flex-col h-full">
			{/* Header */}
			<Header text="Likes" className="flex-shrink-0" />

			{/* Main Content */}
			<div className="flex-grow flex items-center mx-auto w-full max-w-lg">
				<div className="flex flex-col flex-grow overflow-hidden">
					{user.likes.length > 0 ? (
						<>
							<div className="flex-shrink-0 flex-col gap-3 text-center p-3 font-semibold text-xl text-black">
								{user.likes.length} people liked you
							</div>
							<List detail={user.likes} />
						</>
					) : (
						<div className="flex-shrink-0 flex-col gap-3 text-center p-3 font-semibold text-xl text-black">
							No one liked you yet
						</div>
					)}
				</div>
			</div>
			{/* MenuBar */}
			<div className="flex-shrink-0">
				<MenuBar />
			</div>
		</div>
	) : (
		<Spinner />
	);
}

export default Likes;

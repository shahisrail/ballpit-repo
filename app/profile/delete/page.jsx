"use client";
import { useState } from "react";
import { DeleteButton, CancelButton } from "./ActionButtons";
import { useRouter } from "next/navigation";
import { signOut as signOutNextAuth, useSession } from "next-auth/react";
import {
	deleteUser,
	EmailAuthProvider,
	reauthenticateWithCredential,
	signInWithCredential,
} from "firebase/auth";
import Modal from "@/app/components/Modal";
import { Spinner } from "@/app/components/Spinner";
import { auth } from "@/app/config/firebase";
import { useNewNotification } from "@/app/contexts/NewNotificationProvider";

function DeleteAccountModal() {
	const router = useRouter();
	const [showPassword, setShowPassword] = useState(false);
	const [password, setPassword] = useState("");
	const [passwordError, setPasswordError] = useState("");
	const [deleting, setDeleting] = useState(false);
	const { showNotification } = useNewNotification();

	const { data: session, status } = useSession();

	const togglePasswordVisibility = () => {
		setShowPassword((prevState) => !prevState);
	};

	const handlePasswordChange = (e) => {
		const value = e.target.value;
		setPassword(value);
	};

	if (status === "loading") return <Spinner />;
	if (status === "unauthenticated") router.push("/auth/signin");

	const handleDelete = async () => {
		try {
			setDeleting(true);
			if (password.length === 0) {
				setPasswordError("Password is required");
				return;
			}
			setPasswordError("");
			await signInWithCredential(
				auth,
				EmailAuthProvider.credential(session.user.email, password)
			);
			await fetch(`/api/users?id=${session.user.id}`, {
				method: "DELETE",
			});
			await deleteUser(auth.currentUser);
			await signOutNextAuth({ redirect: true, callbackUrl: "/auth/signin" });
		} catch (e) {
			if (e.code === "auth/invalid-credential") {
				showNotification("Incorrect password. Try again.", "error");
				setPasswordError("Incorrect password.");
			}
			console.log(e);
		} finally {
			setDeleting(false);
		}
	};

	const handleCancel = () => {
		router.push("/profile");
	};

	return (
		<div
			className="absolute flex flex-col animate-slide-in-right items-center pt-72 mx-auto w-full bg-opacity-80 max-w-[534px]"
			role="dialog"
			aria-labelledby="delete-account-title"
			aria-describedby="delete-account-description">
			<div className="flex overflow-hidden flex-col mt-52 pt-20 w-full rounded-[32px_32px_0px_0px]">
				<Modal
					isOpen={true}
					overlayClassName="animate-slideUp"
					noCloseButton={true}
					onClose={handleCancel}
					animationDuration="1s">
					<div className="flex flex-col px-6 pt-8 max-w-[600px]">
						<div className="flex flex-col justify-center items-center py-1 w-20 min-h-[80px] rounded-[999px]">
							<img
								loading="lazy"
								src="/assets/images/valentine_broken_heart.webp"
								alt="Send a Gift to unlock chat"
								className="object-contain w-full aspect-square scale-150 rotate-[-10deg]"
							/>
						</div>
						<div className="flex flex-col mt-6 w-full">
							<h1 className="text-[32px]">Delete your account?</h1>
							<p className="text-gray-600 text-[1.3rem]">
								{" "}
								Are you sure you want to delete your account? This action is permanent
								and cannot be undone. If you're certain, please confirm your decision
								and enter your password.
							</p>
						</div>
						<div className="w-full mt-4">
							<label className="block font-semibold text-lg text-black mb-2">
								Password:
							</label>
							<div className="relative">
								<input
									type={showPassword ? "text" : "password"} // Toggle between "text" and "password"
									placeholder="Enter your Password"
									value={password}
									onChange={handlePasswordChange} // Validate password dynamically as user types
									className={`pl-6 pr-12 w-full py-[17px] px-[17px] border-2 ${
										passwordError && password.length !== 0
											? "border-red-500"
											: "border-[#E5E5E5]"
									} rounded-[29px] text-base text-left focus:border-Primary-500 focus:outline-none`}
								/>
								{/* Icon for toggling password visibility */}
								<img
									src={
										showPassword ? "/assets/svgs/view-off.svg" : "/assets/svgs/view.svg"
									}
									alt="Toggle visibility"
									className="absolute top-1/2 right-6 transform -translate-y-1/2 cursor-pointer"
									onClick={togglePasswordVisibility} // Pass the function reference here
								/>
							</div>
						</div>
						<div className="flex gap-4 items-start mt-6 w-full text-base font-medium tracking-normal leading-none">
							<DeleteButton loading={deleting} onClick={handleDelete} />
							<CancelButton onClick={handleCancel} />
						</div>
					</div>
				</Modal>
			</div>
		</div>
	);
}

export default DeleteAccountModal;

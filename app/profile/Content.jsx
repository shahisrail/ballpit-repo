"use client";
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { getDownloadURL, getMetadata, ref } from "firebase/storage";
import { storage } from "../config/firebase";
import { Spinner } from "../components/Spinner";

export function Content({ userData }) {
	const router = useRouter();
	const Perview = () => {
		router.push("/profile/preview");
	};
	console.log("user data here: ", userData);
	const [activeIndex, setActiveIndex] = useState(0); // Tracks the active/current slide
	const [isResetting, setIsResetting] = useState(false); // Tracks if a slide is resetting its position
	const [loading, setLoading] = useState(true);

	// Example slides for carousel
	const slides = [
		{
			id: 1,
			bgColor: "#E7F8F3",
			title: "Complete Profile Settings",
			description: "Finish setting up your profile for a better experience.",
			image: "/assets/svgs/profile_slider_1.svg",
			titleColor: "text-emerald-500",
			descriptionColor: "text-emerald-600",
		},
		{
			id: 2,
			bgColor: "#EFEDFD",
			title: "Set up your AI Persona",
			description: "Craft your own unique AI persona.",
			image: "/assets/images/slider.png",
			titleColor: "text-[#5B49EF]",
			descriptionColor: "text-[#493ABF]",
		},
	];

	const slideDuration = 1800; // Time for each slide to move (3 seconds)
	const resetDuration = 1000; // Time for the "out-to-out" transition (1 second)
	const waitDuration = 0; // No waiting, continuous animation
	const [mediaType, setMediaType] = useState(null); // State to store the media type (image or video)
	const [mediaUrl, setMediaUrl] = useState(null); // State to store the media URL
	// Fetch the image from Firebase Storage when the component is rendered
	useEffect(() => {
		if (!userData?.uid) return;
		let mounted = true;
		(async () => {
			try {
				const res = await fetch(`/api/avatar?id=${userData.uid}`);
				const { avatar } = await res.json();
				console.log("response: ", avatar);
				if (mounted) {
					setMediaUrl(avatar?.downloadURL);
					setMediaType(avatar?.type);
				}
			} catch (e) {
				console.error(e);
			} finally {
				if (mounted) setLoading(false);
			}
		})();
		return () => {
			mounted = false;
		};
	}, [userData?.uid]); // ← ONLY uid in the dep list

	const intervalRef = useRef(null); // Reference for the carousel's interval

	// Function to start the timer
	const startCarousel = () => {
		// Clear any existing interval before starting a new one
		clearInterval(intervalRef.current);

		intervalRef.current = setInterval(() => {
			setIsResetting(false); // Start the animation for the current slide

			// Wait until the slide moves completely out of view (to the left)
			setTimeout(() => {
				setIsResetting(true); // Trigger the "out-to-out" animation
				setTimeout(() => {
					// After the reset animation, move to the next slide
					setActiveIndex((prevIndex) => (prevIndex + 1) % slides.length);
					setIsResetting(false); // Reset the animation state
				}, resetDuration);
			}, slideDuration); // Wait for the slide to exit before resetting
		}, slideDuration + resetDuration + waitDuration); // Add resetDuration and waitDuration to the total time
	};

	// Function to stop the timer
	const stopCarousel = () => {
		clearInterval(intervalRef.current); // Clear the interval using the ref
		intervalRef.current = null; // Reset the reference
	};

	// Handle visibility changes
	// ✅ only runs once, and only after loading is false & mediaType is set
	useEffect(() => {
		if (loading || mediaType == null) return;

		const handleVisibilityChange = () => {
			document.hidden ? stopCarousel() : startCarousel();
		};
		document.addEventListener("visibilitychange", handleVisibilityChange);
		startCarousel();

		return () => {
			stopCarousel();
			document.removeEventListener("visibilitychange", handleVisibilityChange);
		};
	}, [loading, mediaType]);

	useEffect(() => {
		console.log("🔄 loading:", loading, "mediaType:", mediaType);
	}, [loading, mediaType]);

	// Carousel logic

	if (loading) {
		return <Spinner />;
	}
	if (!loading && mediaType == null) return <Spinner />;

	if (mediaType === "image") {
		return (
			<div className="flex flex-col overflow-hidden w-full bg-white border-zinc-200">
				{/* Header Section */}
				<div className="flex overflow-hidden flex-col h-56 w-[100%] relative">
					<div className="relative flex w-full bg-[#EFEDFD] min-h-28 overflow-hidden">
						<img
							loading="lazy"
							src="/assets/svgs/blue_love2.svg"
							alt="Background decoration"
							className="absolute z-0 w-[200px] bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 object-contain max-w-full shadow-sm aspect-square"
						/>
					</div>
					<div className="relative">
						<img
							loading="lazy"
							src={mediaUrl || "/assets/images/temp.jfif"} // Fallback to a default image if mediaUrl is null
							alt="Profile"
							className="absolute bg-Primary-800 z-10 w-[90px] bottom-1/2 left-1/2 transform -translate-x-1/2 translate-y-1/2 max-w-full shadow-sm aspect-square rounded-full outline outline-[3px] outline-[#5B49EF] border border-[3px] border-white object-cover"
						/>
						<img
							className="absolute w-8 h-8 left-[279px] z-40 top-4"
							src="/assets/icon_plus.png"></img>
					</div>

					<div className="flex flex-col justify-center items-center mt-14">
						<div className="text-xl tracking-tight leading-tight text-black">
							{userData?.name || "Guest"}
						</div>
						<button
							className="flex items-center mt-1 text-base tracking-normal leading-none text-indigo-600"
							onClick={Perview}>
							<div className="gap-2 self-stretch px-2 my-auto text-ellipsis">
								Preview my profile
							</div>
							<Image
								loading="lazy"
								src="/assets/svgs/next_profile.svg"
								width="28"
								height="28"
								alt=""
								className="object-contain shrink-0 self-stretch my-auto w-5 aspect-square"
							/>
						</button>
					</div>
				</div>

				{/* Carousel Section */}
				{userData.role == 1 && (
					<div
						className="relative w-full h-[100px] bg-white"
						style={{ overflow: "hidden" }} // Ensures content outside of this area is hidden
					>
						{slides.map((slide, index) => (
							<div
								key={slide.id}
								className={`absolute top-0 w-full h-full transition-transform ${
									index === activeIndex
										? "translate-x-0 duration-[1800ms] ease-in-out" // Active slide in the center (3 seconds)
										: isResetting
										? "translate-x-[120%] duration-[1000ms] ease-out invisible" // Smooth out-to-out transition (1 second)
										: "-translate-x-full duration-[1800ms] ease-in-out" // Exiting slide moves out to the left (3 seconds)
								}`}>
								<div className="flex w-[100%] justify-center">
									<div
										className={`flex overflow-hidden p-[1vh] rounded-2xl h-[95px] w-[90%]  pl-[20px]`}
										style={{ backgroundColor: slide.bgColor }}>
										<div className="flex flex-1 shrink gap-4 items-center self-stretch my-auto w-full basis-0 min-w-[240px]">
											<div className="flex flex-col flex-1 shrink self-stretch my-auto basis-0 min-w-[240px]">
												<div
													className={`text-lg font-semibold tracking-tight leading-none ${slide.titleColor}`}>
													{slide.title}
												</div>
												<div
													className={`mt-2 text-base tracking-normal leading-6 ${slide.descriptionColor}`}>
													{slide.description}
												</div>
											</div>
											<img
												loading="lazy"
												src={slide.image}
												width="80px"
												alt=""
												className="object-contain shrink-0 self-stretch my-auto aspect-square "
											/>
										</div>
									</div>
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		);
	} else if (mediaType === "video") {
		return (
			<div className="flex flex-col overflow-hidden w-full bg-white border-zinc-200">
				{/* Header Section */}
				<div className="flex overflow-hidden flex-col h-56 w-[100%] relative">
					<div className="relative flex w-full bg-[#EFEDFD] min-h-28 overflow-hidden">
						<img
							loading="lazy"
							src="/assets/svgs/blue_love2.svg"
							alt="Background decoration"
							className="absolute z-0 w-[200px] bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 object-contain max-w-full shadow-sm aspect-square"
						/>
					</div>

					<video
						src={mediaUrl}
						className="absolute z-10 w-[90px] h-[90px] bottom-1/2 left-1/2 transform -translate-x-1/2 translate-y-1/2 max-w-full shadow-sm aspect-square rounded-full outline outline-[3px] outline-[#5B49EF] border border-[3px] border-white object-cover"
						autoPlay
						loop
						muted
						playsInline
					/>

					<div className="flex flex-col justify-center items-center mt-14">
						<div className="text-xl tracking-tight leading-tight text-black">
							{userData?.name || "Guest"}
						</div>
						<button
							className="flex items-center mt-1 text-base tracking-normal leading-none text-indigo-600"
							onClick={Perview}>
							<div className="gap-2 self-stretch px-2 my-auto text-ellipsis">
								Preview my profile
							</div>
							<Image
								loading="lazy"
								src="/assets/svgs/next_profile.svg"
								width="28"
								height="28"
								alt=""
								className="object-contain shrink-0 self-stretch my-auto w-5 aspect-square"
							/>
						</button>
					</div>
				</div>

				{/* Carousel Section */}
				{userData.role == 1 && (
					<div
						className="relative w-full h-[100px] bg-white"
						style={{ overflow: "hidden" }} // Ensures content outside of this area is hidden
					>
						{slides.map((slide, index) => (
							<div
								key={slide.id}
								className={`absolute top-0 w-full h-full transition-transform ${
									index === activeIndex
										? "translate-x-0 duration-[2000ms] ease-in-out" // Active slide in the center
										: isResetting
										? "translate-x-[120%] duration-[1000ms] ease-out invisible" // Smooth out-to-out transition (visible reset just past the viewport)
										: "-translate-x-full duration-[1000ms] ease-in-out" // Exiting slide moves out to the left
								}`}>
								<div className="flex w-[100%] justify-center">
									<div
										className={`flex overflow-hidden p-[1vh] rounded-2xl h-[95px] w-[90%]  pl-[20px]`}
										style={{ backgroundColor: slide.bgColor }}>
										<div className="flex flex-1 shrink gap-4 items-center self-stretch my-auto w-full basis-0 min-w-[240px]">
											<div className="flex flex-col flex-1 shrink self-stretch my-auto basis-0 min-w-[240px]">
												<div
													className={`text-lg font-semibold tracking-tight leading-none ${slide.titleColor}`}>
													{slide.title}
												</div>
												<div
													className={`mt-2 text-base tracking-normal leading-6 ${slide.descriptionColor}`}>
													{slide.description}
												</div>
											</div>
											<img
												loading="lazy"
												src={slide.image}
												width="80px"
												alt=""
												className="object-contain shrink-0 self-stretch my-auto aspect-square "
											/>
										</div>
									</div>
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		);
	}
}

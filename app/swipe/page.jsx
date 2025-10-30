"use client";
import "./swipe.css";
import React, { useState, useMemo, useRef, useEffect } from "react";
import TinderCard from "react-tinder-card";
import DiscoverHeader from "./Header";
import MenuBar from "../components/MenuBar";
import ActionButton from "../components/ActionButton";
import InterestTag from "../components/InterestTag";
import Result from "../components/Result";
import Modal from "../components/Modal";
import { useRouter } from "next/navigation";
import { Spinner } from "../components/Spinner";
import { storage, database } from "../config/firebase";
import { getDownloadURL, getMetadata, ref } from "firebase/storage";
import { ref as dataref, onValue } from "firebase/database";
import { useSession } from "next-auth/react";
import { useAuth } from "../contexts/AuthProvider";
import Avatar from "../components/Avatar";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function App() {
	const [db, setDb] = useState([]);
	const [online, setOnline] = useState({});
	const [loading, setLoading] = useState(true);
	const [interest, setInterest] = useState([]);
	const [childRefs, setChildRefs] = useState([]);
	const [free, setFree] = useState();
	const [currentIndex, setCurrentIndex] = useState(-1);
	const { data: session } = useSession();
	const { user, updateUser } = useAuth();
	const [likes, setLikes] = useState([]);
	const [only, setOnly] = useState(true);
	const [show, setshow] = useState(false);
	const [data, setData] = useState(false);
	const [detail, setDetail] = useState([]);

	// useEffect(() => {
	//   childRefs.current = Array(db.length)
	//     .fill(0)
	//     .map((_, i) => childRefs.current[i] || useRef());
	// }, [db.length]);

	useEffect(() => {
		const fetchInterestData = async () => {
			try {
				const response = await fetch("/api/interests", {
					method: "GET",
					headers: {
						"Content-Type": "application/json",
					},
				});
				if (!response.ok) throw new Error("Network response was not ok");
				setInterest(await response.json());
			} catch (error) {
				console.error("Error fetching interests:", error);
			}
		};

		const fetchData = async () => {
			try {
				setLoading(true);
				const response = await fetch("/api/users?id=all", {
					method: "GET",
					headers: {
						"Content-Type": "application/json",
					},
				});
				if (!response.ok) throw new Error("Network response was not ok");
				let data = await response.json();
				let filter = [];
				let swipeData = data.filter((item) => {
					if (user.uid !== item.uid)
						return !user.likes.some((likedItem) => likedItem.uid === item.uid);
				});
				switch (user.interested) {
					case "1":
						filter = swipeData.filter(
							(item) => item.role == 1 && item.gender == "false"
						);
						break;
					case "0":
						filter = swipeData.filter(
							(item) => item.role == 1 && item.gender == "true"
						);
						break;
					case "2":
						filter = swipeData.filter((item) => item.role == 1);
						break;
				}
				setDb(filter);
				if (filter && filter.length > 0) {
					if (currentIndex === -1) setCurrentIndex(filter.length - 1);
					setFree(filter[0].free || false);
					const onlineStatus = {};
					for (const item of filter) {
						const onlineRef = dataref(database, `online/${item.uid}`);
						onValue(onlineRef, (snapshot) => {
							onlineStatus[item.uid] = snapshot.val();
						});
					}
					setOnline(onlineStatus);
				} else {
					setDb([]);
				}
			} catch (error) {
				console.error("Error fetching data:", error);
			} finally {
				setLoading(false);
			}
		};

		const pushData = async () => {
			user &&
				user.likes.map((item) => {
					setLikes((prev) => [...prev, item.id]);
				});
		};

		fetchInterestData();
		if (user && only) {
			fetchData();
			pushData();
			setOnly(false);
		}
	}, [user]);

	useEffect(() => {
		console.log("Updated db:", db);
	}, [db]);

	const currentIndexRef = useRef(currentIndex);
	const [left, setLeft] = useState("invisible");
	const [right, setRight] = useState("invisible");
	useEffect(() => {
		setChildRefs((prevRefs) =>
			Array(db && db.length)
				.fill(0)
				.map((_, i) => prevRefs[i] || React.createRef())
		);
	}, [db]);

	const updateCurrentIndex = (val) => {
		setCurrentIndex(val);
		currentIndexRef.current = val;
	};

	const swiped = async (direction, index, character) => {
		let id = character.id;
		if (direction === "right" && !character.free) {
			toast("Text change: Show love, send a gift to chat ❤️!!");
			childRefs[index].current.restoreCard();
			return;
		}
		switch (direction) {
			case "left":
				setLeft("visible animate-bounce z-10");
				setTimeout(() => setLeft("invisible"), 1000);
				break;
			case "right":
				setRight("visible animate-bounce z-10");
				setTimeout(() => setRight("invisible"), 1000);
				if (likes.length !== 0 && !likes.includes(id)) {
					detail.push(character);
				} else {
					setLikes([id]);
					setDetail([character]);
				}
				if (!likes.includes(id)) {
					const response = await fetch(`/api/users?id=${session.user.id}`, {
						method: "PUT",
						headers: {
							"Content-Type": "application/json",
						},
						body: JSON.stringify({
							likes: [...likes, id],
						}),
					});
					setLikes([...likes, id]);
					if (!response.ok) throw new Error("Network response was not ok");
				}
				updateUser({ likes: detail });
				break;
		}
		updateCurrentIndex(index - 1);
		if (index > 0) {
			setFree(db[index - 1].free || false);
		} else setFree(false);
		if (currentIndex <= 0) {
			setData(false);
		} else setData(true);
	};

	const outOfFrame = (name, idx) => {
		currentIndexRef.current >= idx && childRefs[idx].current.restoreCard();
	};

	const goBack = async () => {
		let canGoBack = currentIndex < db.length - 1;
		if (!canGoBack) return;
		const newIndex = currentIndex + 1;
		updateCurrentIndex(newIndex);
		await childRefs[newIndex].current.restoreCard();
	};
	const router = useRouter();
	const onClose = () => {
		setshow(false);
	};

	const start = async () => {
		const response = await fetch("/api/chat", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				creator: session.user.id,
				receiver: db[currentIndex].uid,
			}),
		});
		const chatId = await response.json();
		if (!response.ok)
			throw new Error(
				`Failed to create Stripe Checkout session: ${response.statusText}`
			);
		router.push(`/chat/${chatId.id}`);
	};

	const showmore = (user) => {
		sessionStorage.setItem("name", user.name);
		sessionStorage.setItem("birthday", JSON.stringify(user.birthday));
		let interests = [];
		user.interests.map((value) =>
			interest.map((interesting, index) => {
				if (interesting.id == value)
					interests.push({ emoji: interesting.emoji, name: interesting.name });
			})
		);
		sessionStorage.setItem("interests", JSON.stringify(Array.from(interests)));
		sessionStorage.setItem("free", user.free);
		sessionStorage.setItem("gender", user.gender);
		sessionStorage.setItem("description", user.description);
		sessionStorage.setItem("interested", user.interested);
		sessionStorage.setItem("hope", user.hope);
		router.push(`/detail/${user.uid}/more`);
	};

	if (loading) {
		return <Spinner />;
	}

	return (
		<div className="flex flex-col h-screen appswipe">
			<DiscoverHeader
				className="flex flex-col flex-shrink-0"
				onClick={() => goBack()}
			/>
			<div className="flex flex-grow overflow-hidden items-center mx-auto w-full max-w-lg">
				<div className="relative flex flex-grow w-full my-[5px] overflow-hidden justify-center">
					<div className="w-full">
						<div className="flex gap-10 justify-between items-center pt-[28vh]">
							<div
								className={`flex overflow-hidden justify-center items-center self-stretch w-20 h-20 bg-red-500 min-h-[80px] rounded-[999px] px-5 my-auto ${left}`}>
								<img
									loading="lazy"
									src="/assets/svgs/cancel.svg"
									className="object-contain self-stretch my-auto w-6 aspect-square"
								/>
							</div>
							{!data && (
								<div className="absolute">
									<Result
										text="No results found"
										detail="It looks like there are no results to show right now. Try adjusting your search terms or check back later for updates!"
									/>
								</div>
							)}
							{db.length > 0 &&
								db.map((character, index) => {
									return (
										<TinderCard
											ref={childRefs[index]}
											className="absolute w-[92%] h-[92%] left-[4%] items-center"
											key={character.id}
											preventSwipe={["up", "down"]}
											onSwipe={(dir) => swiped(dir, index, character)}
											onCardLeftScreen={() => outOfFrame(character.name, index)}>
											<Avatar
												src={character.uid}
												className={`rounded-3xl card cursor-pointer object-cover ${
													currentIndex === index && currentIndex > 0
														? "shadow-custom"
														: "shadow-none"
												} ${currentIndex - 1 === index ? "blurred" : "unblurred"}`}
											/>
											<div className="absolute rounded-3xl inset-0 bg-gradient-to-t from-gray-900/25 to-transparent"></div>
											<button
												className="bg-emerald-600 rounded-xl w-32 absolute top-3 right-3 text-white"
												onClick={() => showmore(character)}>
												Show More
											</button>
											<div className="flex absolute left-0 bottom-0 z-0 gap-4 items-start p-6">
												<div className="flex flex-col flex-1 shrink w-full basis-0 max-w-[360px]">
													{online[character.uid] ? (
														<div className="flex justify-center items-center self-start px-1.5 text-sm font-medium tracking-normal leading-none text-white whitespace-nowrap bg-emerald-600 min-h-[24px] rounded-[800px]">
															<div className="flex items-center self-stretch my-auto">
																<img
																	loading="lazy"
																	src="/assets/svgs/online.svg"
																	alt="Online status indicator"
																	className="object-contain shrink-0 self-stretch my-auto w-3 aspect-square"
																/>
																<div className="gap-2.5 self-stretch px-1 my-auto">Online</div>
															</div>
														</div>
													) : (
														<div className="flex justify-center items-center self-start px-1.5 text-sm font-medium tracking-normal leading-none text-white whitespace-nowrap bg-red-600 min-h-[24px] rounded-[800px]">
															<div className="flex items-center self-stretch my-auto">
																<img
																	loading="lazy"
																	src="/assets/svgs/online.svg"
																	alt="Online status indicator"
																	className="object-contain shrink-0 self-stretch my-auto w-3 aspect-square"
																/>
																<div className="gap-2.5 self-stretch px-1 my-auto">Offline</div>
															</div>
														</div>
													)}
													<div className="flex flex-col mt-2 w-full">
														<div className="flex gap-1 items-start w-full text-3xl font-semibold tracking-tighter leading-none text-white">
															<div>{character.name}</div>
															<div>-</div>
															<div>
																{new Date().getFullYear() -
																	parseInt(character.birthday.year, 10)}
															</div>
														</div>
														<div className="flex gap-2 flex-wrap items-start mt-2 text-sm tracking-normal whitespace-nowrap">
															{character.interests.map((value) =>
																interest.map(
																	(interesting, index) =>
																		interesting.id == value && (
																			<InterestTag
																				key={index}
																				emoji={interesting.emoji}
																				label={interesting.name}
																			/>
																		)
																)
															)}
														</div>
													</div>
												</div>
											</div>
										</TinderCard>
									);
								})}
							<div
								className={`flex overflow-hidden justify-center items-center self-stretch w-20 h-20 bg-emerald-500 min-h-[80px] rounded-[999px] px-5 my-auto ${right}`}>
								<img
									loading="lazy"
									src="/assets/svgs/tick.svg"
									className="object-contain self-stretch my-auto w-6 aspect-square"
								/>
							</div>
						</div>
					</div>
				</div>
				<div className="flex-shrink-0 relative pb-4 pt-2 flex items-start px-4 w-full text-base font-medium tracking-normal leading-none text-white border-t border-zinc-200">
					<div className="flex flex-1 shrink gap-4 items-center w-full basis-0 min-w-[240px]">
						{user.role == 0 && currentIndex >= 0 ? (
							<>
								{!((db && db[currentIndex].free) || false) ? (
									<ActionButton
										icon="/assets/svgs/chat_lock.svg"
										label="Chat"
										variant="secondary"
										onClick={() => setshow(true)}
									/>
								) : (
									<ActionButton
										icon="/assets/svgs/chat_enable.svg"
										label="Chat"
										variant="Enable"
										onClick={() => start()}
									/>
								)}
								<ActionButton
									icon="/assets/svgs/gift.svg"
									label="Send Gift"
									variant="primary"
									onClick={() => setshow(true)}
								/>
							</>
						) : currentIndex < 0 ? (
							<ActionButton
								icon="/assets/svgs/chat_lock.svg"
								label="Chat"
								variant="secondary"
							/>
						) : (
							<ActionButton
								icon="/assets/svgs/chat_enable.svg"
								label="Chat"
								variant="Enable"
								onClick={() => start()}
							/>
						)}
					</div>
				</div>
			</div>
			<div className="flex-shrink-0">
				<MenuBar />
			</div>
			<Modal
				isOpen={show}
				overlayClassName="animate-slideUp"
				noCloseButton={true}
				className="rounded-t-[32px]"
				onClose={onClose}>
				<div className="flex flex-col px-6 pt-8 max-w-[600px]">
					<div className="flex flex-col items-center py-1 w-20 min-h-[80px] rounded-[999px]">
						<img
							loading="lazy"
							src="https://firebasestorage.googleapis.com/v0/b/ballpittdev.firebasestorage.app/o/assets%2Fvalentine_gift.webp?alt=media&token=e8c8de95-fd8b-425c-bd90-469af749812a"
							alt="Send a Gift to unlock chat"
							className="object-contain w-full aspect-square scale-150"
						/>
					</div>
					<div className="flex flex-col mt-6 w-full">
						<h1 className="text-[32px]">Send a Gift to unlock chat</h1>
						<p className="text-gray-600 text-[1.15rem]">
							To start an unforgettable conversation, send a thoughtful gift to break
							the ice. A small gesture can create a big impact—making your connection
							warmer, more personal, and opening doors to meaningful interactions.
							Ready to make a great first impression?
						</p>
					</div>
					<div className="flex flex-grow justify-around mt-5">
						<button
							className="w-[45%] bg-[#e1e1e2] text-black py-4 rounded-full text-base font-medium mb-4 hover:opacity-90 transition-opacity duration-200"
							onClick={() => onClose()}>
							Cancel
						</button>
						<button
							className="w-[45%] bg-[#5B49EF] text-white py-4 rounded-full text-base font-medium mb-4 hover:opacity-90 transition-opacity duration-200"
							onClick={() => {
								router.push("/gift/store");
								sessionStorage.setItem("receiver", db[currentIndex].uid);
							}}>
							Open Gift Store
						</button>
					</div>
				</div>
			</Modal>
			<ToastContainer />
		</div>
	);
}

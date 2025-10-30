// app/instantChat/[demoId]/page.jsx

// app/demo/chat/[id]/page.jsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ChatHeader from "@/app/chat/common/ChatHeader";
import moment from "moment";
import { useDemoChat, DemoChatProvider } from "@/app/contexts/DemoChatProvider";
import { Spinner } from "@/app/components/Spinner";
import {
	ref as storageRef,
	getDownloadURL,
	uploadBytes,
} from "firebase/storage";
import { storage } from "@/app/config/firebase";

export const dynamic = "force-dynamic";

/**
 * Renders a single chat bubble. For demo, we want:
 *   •   If isMe === true → align LEFT and use Purple (bg-Primary-500).
 *   •   If isMe === false → align RIGHT and use Gray (bg-Grey-800).
 */

const urlRegex = /(https?:\/\/[^\s]+)/g;

const ChatBubble = ({ isMe, time, type, content, isAI }) => {
	switch (type) {
		case "text":
			// Split content into an array of [text, url, text, url, …]
			const parts = content.split(urlRegex);

			return (
				<div className="w-full flex flex-col">
					{/* Sent (isMe) → justify-end (right); Received → justify-start (left) */}
					<div className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
						<div
							className={`p-4 rounded-t-3xl max-w-[80%] text-md break-words ${
								isMe
									? "rounded-bl-3xl bg-Primary-500 text-white"
									: "rounded-br-3xl bg-[#F4F4F5] text-black"
							}`}>
							{parts.map((part, i) => {
								// If this chunk matches the URL regex, render it as a link
								if (urlRegex.test(part)) {
									return (
										<a
											key={i}
											href={part}
											target="_blank"
											rel="noopener noreferrer"
											className="underline text-blue-600">
											{part}
										</a>
									);
								}
								// Otherwise render plain text
								return <span key={i}>{part}</span>;
							})}
						</div>
					</div>
					<div
						className={`mt-2 flex items-center ${
							isMe ? "justify-end" : "justify-start"
						}`}>
						<p className="text-sm font-mona-sans">
							{moment.duration(moment(time).diff(new Date())).humanize(true)}
						</p>
					</div>
				</div>
			);

		// …keep your other cases (media, gift, info) unchanged…

		case "media":
			return (
				<div className="w-full flex flex-col">
					<div className={`flex ${isMe ? "justify-start" : "justify-end"}`}>
						<div
							className={`rounded-t-3xl max-w-[80%] text-md ${
								isMe
									? "rounded-bl-3xl bg-Primary-500 text-white" // purple + white (left)
									: "rounded-br-3xl bg-[#F4F4F5] text-black" // light‐gray + black (right)
							}`}>
							{content.type === "image" ? (
								<img
									src={content.url}
									alt="Uploaded media"
									className={`max-w-full h-auto rounded-t-3xl ${
										isMe ? "rounded-bl-3xl" : "rounded-br-3xl"
									}`}
								/>
							) : (
								<video
									controls
									className={`max-w-full h-auto rounded-t-3xl ${
										isMe ? "rounded-bl-3xl" : "rounded-br-3xl"
									}`}>
									<source src={content.url} type="video/mp4" />
									Your browser does not support the video tag.
								</video>
							)}
						</div>
					</div>
					<p className={`text-[14px] mt-2 ${isMe ? "text-left" : "text-right"}`}>
						{moment.duration(moment(time).diff(new Date())).humanize(true)}
					</p>
				</div>
			);

		case "gift":
			return (
				<div className="w-full flex flex-col mb-4">
					<div className={`flex ${isMe ? "justify-start" : "justify-end"}`}>
						<div
							className={`rounded-t-3xl max-w-[80%] border-[1px] flex flex-col text-md ${
								isMe ? "rounded-bl-3xl" : "rounded-br-3xl"
							}`}>
							<img
								src={content.url}
								className={`p-9 bg-[#EFEDFD] rounded-t-3xl ${
									isMe ? "rounded-bl-3xl" : "rounded-br-3xl"
								}`}
							/>
							<div className="px-5 py-4 flex">
								<img src="/assets/svgs/gift-light.svg" />
								<h1
									className={`text-[18px] ${
										isMe ? "text-white bg-Primary-500" : "text-Primary-500"
									} ml-2`}>
									You {isMe ? "sent" : "received"} a gift
								</h1>
							</div>
						</div>
					</div>
					<p className={`text-[14px] mt-2 ${isMe ? "text-left" : "text-right"}`}>
						{moment.duration(moment(time).diff(new Date())).humanize(true)}
					</p>
				</div>
			);

		case "info":
			return (
				<>
					<hr />
					<div className="w-full flex p-4">
						<img src="/assets/svgs/info.svg" className="h-[18px]" />
						<p className="px-3 text-xs">{content}</p>
					</div>
					<hr className="mb-4" />
				</>
			);

		default:
			return null;
	}
};

/**
 * Floating action button (unchanged).
 */
const Fab = ({ color, className, onClick, children }) => {
	return (
		<button
			className={`rounded-full flex justify-center items-center h-12 w-12 bg-${
				color || "[#5B49EF]"
			} ${className}`}
			onClick={onClick}>
			{children}
		</button>
	);
};

/**
 * ChatInput: same as before, but calls demo‐chat hooks.
 */
const ChatInput = ({ onEnter, sendMessage, recipientId, isMobile = false }) => {
	const [message, setMessage] = useState("");
	const [attachOpen, setAttachOpen] = useState(false);
	const { setTyping } = useDemoChat();
	const imageInputRef = useRef(null);
	const videoInputRef = useRef(null);
	const [touchStartY, setTouchStartY] = useState(0);

	useEffect(() => {
		if (message) {
			setTyping(true);
			const timeoutId = setTimeout(() => setTyping(false), 500);
			return () => clearTimeout(timeoutId);
		} else {
			setTyping(false);
		}
	}, [message, setTyping]);

	const handleFileUpload = async (event, type) => {
		try {
			const file = event.target.files[0];
			if (!file) return;
			const fileName = `${file.name}-${Math.round(Math.random() * 10000000)}`;
			const storageReference = storageRef(storage, `demoMedias/${fileName}`);
			const snapshot = await uploadBytes(storageReference, file);
			const downloadURL = await getDownloadURL(snapshot.ref);
			sendMessage({ url: downloadURL, type }, "media");
			setAttachOpen(false);
		} catch (e) {
			console.error(`Error uploading ${type}:`, e);
			alert(`Failed to upload ${type}. Please try again.`);
		}
	};

	const router = useRouter();
	const { id } = useParams();

	const handleSendMessage = (text) => {
		if (!text.trim()) return;
		onEnter(text);
		setMessage("");
	};

	const sendGift = () => {
		router.push(`/`);
		// sessionStorage.setItem("demoReceiver", recipientId);
		// sessionStorage.setItem("demoChat", id);
	};

	return (
		<div
			className="w-full flex flex-col py-5 px-4 min-h-auto"
			onTouchStart={(e) => {
				if (isMobile) setTouchStartY(e.touches[0].clientY);
			}}
			onTouchMove={(e) => {
				if (!isMobile) return; // Only handle touch on mobile

				// Close keyboard when user touches and moves upward in input area
				const activeElement = document.activeElement;
				if (
					activeElement &&
					(activeElement.tagName === "INPUT" || activeElement.tagName === "TEXTAREA")
				) {
					const touchY = e.touches[0].clientY;
					const deltaY = touchStartY - touchY;

					// Only close keyboard on upward touch movement (deltaY > 0 means moving up)
					if (deltaY > 0) {
						setTimeout(() => {
							activeElement.blur();
						}, 100);
					}
				}
			}}
			onTouchEnd={() => {
				if (isMobile) setTouchStartY(0);
			}}>
			<input
				type="file"
				accept="image/*"
				ref={imageInputRef}
				onChange={(e) => handleFileUpload(e, "image")}
				className="hidden"
			/>
			<input
				type="file"
				accept="video/*"
				ref={videoInputRef}
				onChange={(e) => handleFileUpload(e, "video")}
				className="hidden"
			/>
			<div className="w-full flex items-center max-h-14">
				<div className={`${message.length > 0 ? "invisible" : "visible"}`}>
					<Fab color="Primary-500" onClick={sendGift}>
						<img src="/assets/svgs/gift.svg" />
					</Fab>
				</div>
				<input
					value={message}
					onChange={(e) => setMessage(e.target.value)}
					onKeyDown={(e) => {
						if (e.key === "Enter" && e.target.value.trim()) {
							handleSendMessage(e.target.value);
						}
					}}
					placeholder="Enter your message"
					className="flex flex-grow mx-4 h-full px-4 py-4 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-Primary-500"
				/>
				{message.length > 0 ? (
					<Fab color="black" onClick={() => handleSendMessage(message)}>
						<img src="/assets/svgs/send.svg" />
					</Fab>
				) : (
					<Fab color="black" onClick={() => setAttachOpen((o) => !o)}>
						<img
							className={`${attachOpen ? "rotate-45" : ""} transition-transform`}
							src="/assets/svgs/plus.svg"
						/>
					</Fab>
				)}
			</div>
			<div
				className={`w-full flex items-center justify-between transition-all ease-in-out ${
					attachOpen && message.length === 0
						? "h-24 mt-4 px-4"
						: "opacity-0 h-0 overflow-hidden mt-0 px-4"
				}`}>
				<button
					className="flex flex-col flex-grow w-full items-center"
					onClick={() => router.push("/")}>
					<div className="p-4 rounded-full flex w-full justify-center items-center bg-Grey-800 mb-3">
						<img src="/assets/svgs/attach-image.svg" />
					</div>
					<p className="font-bricolage">Image</p>
				</button>
				<button
					className="flex flex-col flex-grow w-full items-center ml-4"
					onClick={() => router.push("/")}>
					<div className="p-4 rounded-full flex w-full justify-center items-center bg-Grey-800 mb-3">
						<img src="/assets/svgs/attach-video.svg" />
					</div>
					<p className="font-bricolage">Video</p>
				</button>
			</div>
		</div>
	);
};

/**
 * Typing indicator for demo chat.
 */
const TypingIndicator = ({ name }) => (
	<div className="w-full mt-4">
		<i className="italic px-4 py-2.5 text-gray-500 border-[1px] rounded-tl-3xl rounded-tr-3xl rounded-br-3xl">
			{name} is typing...
		</i>
	</div>
);

/**
 * DemoChatMain: Renders the chat UI using demo context.
 */
const DemoChatMain = () => {
	const { demoId } = useParams();
	const router = useRouter();
	const {
		sendMessage,
		messages,
		typingUsers,
		recipientName,
		recipientId,
		loading,
	} = useDemoChat();

	// ✅ Hooks must come first
	const chatContainerRef = useRef(null);
	const headerRef = useRef(null);

	const [viewportHeight, setViewportHeight] = useState(0); // Start with 0 to avoid hydration mismatch
	const [isMobile, setIsMobile] = useState(false);

	// Detect if device is mobile
	useEffect(() => {
		const detectMobile = () => {
			const userAgent = navigator.userAgent || navigator.vendor || window.opera;
			const isMobileDevice =
				/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
					userAgent
				);
			const isSmallScreen = window.innerWidth <= 768; // Consider screens <= 768px as mobile
			setIsMobile(isMobileDevice || isSmallScreen);
		};

		detectMobile();
		window.addEventListener("resize", detectMobile);

		return () => {
			window.removeEventListener("resize", detectMobile);
		};
	}, []);

	// Set viewport height after hydration
	useEffect(() => {
		const updateViewportHeight = () => {
			if (typeof window !== "undefined") {
				setViewportHeight(
					window.visualViewport ? window.visualViewport.height : window.innerHeight
				);
			}
		};

		updateViewportHeight();

		if (typeof window !== "undefined" && window.visualViewport) {
			window.visualViewport.addEventListener("resize", updateViewportHeight);
			return () => {
				window.visualViewport.removeEventListener("resize", updateViewportHeight);
			};
		}
	}, []);

	// scroll to bottom on new messages
	useEffect(() => {
		const scrollToBottom = () => {
			const el = chatContainerRef.current;
			if (!el) return;
			el.scrollTop = el.scrollHeight;
		};

		scrollToBottom();
		const timeoutId = setTimeout(scrollToBottom, 100);
		return () => clearTimeout(timeoutId);
	}, [messages]);

	// Auto-scroll when keyboard appears and handle viewport layout (mobile only)
	useEffect(() => {
		const chatContainer = chatContainerRef.current;
		if (!chatContainer || !isMobile) return; // Only apply on mobile devices

		const scrollToBottom = () => {
			chatContainer.scrollTop = chatContainer.scrollHeight;
		};

		// Handle keyboard open/close and viewport adjustments
		const handleViewportChange = () => {
			const visualViewport = window.visualViewport;
			if (!visualViewport) return;

			const currentHeight = visualViewport.height;
			const fullHeight = window.screen.height;
			const isKeyboardOpen = currentHeight < fullHeight * 0.75; // Keyboard likely open if height < 75% of screen

			if (isKeyboardOpen) {
				// Keyboard is open - adjust layout
				document.body.style.height = currentHeight + "px";
				document.documentElement.style.height = currentHeight + "px";

				// Ensure no gaps by setting exact viewport height
				setViewportHeight(currentHeight);

				// Auto-scroll to bottom after layout adjustment
				setTimeout(() => {
					scrollToBottom();
				}, 100);
			} else {
				// Keyboard is closed - restore full height
				document.body.style.height = fullHeight + "px";
				document.documentElement.style.height = fullHeight + "px";
				setViewportHeight(fullHeight);
			}
		};

		// Listen for visual viewport changes (keyboard open/close)
		if (window.visualViewport) {
			window.visualViewport.addEventListener("resize", handleViewportChange);
		}

		return () => {
			if (window.visualViewport) {
				window.visualViewport.removeEventListener("resize", handleViewportChange);
			}
		};
	}, [isMobile]);

	// viewport resize
	useEffect(() => {
		const setHeight = () => {
			if (window.visualViewport) {
				setViewportHeight(window.visualViewport.height);
			} else {
				setViewportHeight(window.innerHeight);
			}
		};

		setHeight();

		if (window.visualViewport) {
			window.visualViewport.addEventListener("resize", setHeight);
		} else {
			window.addEventListener("resize", setHeight);
		}

		return () => {
			if (window.visualViewport) {
				window.visualViewport.removeEventListener("resize", setHeight);
			} else {
				window.removeEventListener("resize", setHeight);
			}
		};
	}, []);

	// lock body scroll and handle keyboard layout (mobile only)
	useEffect(() => {
		if (!isMobile) return; // Only apply on mobile devices

		const setBodyHeight = () => {
			const height = window.visualViewport
				? window.visualViewport.height
				: window.innerHeight;
			document.body.style.overflow = "hidden";
			document.documentElement.style.overflow = "hidden";
			document.body.style.height = height + "px";
			document.documentElement.style.height = height + "px";
			document.body.style.position = "fixed";
			document.body.style.width = "100%";
			document.body.style.top = "0";
			document.body.style.left = "0";
		};

		setBodyHeight();

		if (window.visualViewport) {
			window.visualViewport.addEventListener("resize", setBodyHeight);
		} else {
			window.addEventListener("resize", setBodyHeight);
		}

		return () => {
			if (window.visualViewport) {
				window.visualViewport.removeEventListener("resize", setBodyHeight);
			} else {
				window.removeEventListener("resize", setBodyHeight);
			}
			// Restore normal body styles when component unmounts or switches to desktop
			document.body.style.overflow = "";
			document.documentElement.style.overflow = "";
			document.body.style.height = "";
			document.documentElement.style.height = "";
			document.body.style.position = "";
			document.body.style.width = "";
			document.body.style.top = "";
			document.body.style.left = "";
		};
	}, [isMobile]);

	// ✅ Conditional rendering after all hooks
	if (!demoId || !demoId.startsWith("guest-")) {
		return <p className="text-red-600 p-4">Invalid demo chat ID.</p>;
	}

	if (loading) {
		return <Spinner />;
	}

	if (!viewportHeight) return null;

	return (
		<div
			style={
				isMobile
					? {
							// Mobile: Full screen with fixed positioning
							height: viewportHeight,
							display: "flex",
							flexDirection: "column",
							overflow: "hidden",
							position: "fixed",
							top: 0,
							left: 0,
							right: 0,
							bottom: 0,
							width: "100%",
					  }
					: {
							// Desktop/Large devices: Normal layout
							height: "100vh",
							display: "flex",
							flexDirection: "column",
							overflow: "hidden",
							position: "relative",
							maxWidth: "100%",
					  }
			}>
			{/* Header */}
			<div
				ref={headerRef}
				onTouchStart={(e) => {
					if (isMobile) headerRef.current.touchStartY = e.touches[0].clientY;
				}}
				onTouchMove={(e) => {
					if (!isMobile) return; // Only handle touch on mobile

					const touchStartY = headerRef.current.touchStartY || 0;
					const touchY = e.touches[0].clientY;
					const deltaY = touchStartY - touchY;

					// Only close keyboard on upward touch movement (deltaY > 0 means moving up)
					if (deltaY > 0) {
						const activeElement = document.activeElement;
						if (
							activeElement &&
							(activeElement.tagName === "INPUT" ||
								activeElement.tagName === "TEXTAREA")
						) {
							activeElement.blur();
						}

						// Also blur any focused elements
						const inputs = document.querySelectorAll("input, textarea");
						inputs.forEach((input) => {
							if (input === activeElement) {
								input.blur();
							}
						});
					}
				}}
				onTouchEnd={() => {
					if (isMobile && headerRef.current) {
						headerRef.current.touchStartY = 0;
					}
				}}
				style={{
					flexShrink: 0,
					background: "#fff",
					zIndex: 10,
					position: isMobile ? "sticky" : "relative",
					top: isMobile ? 0 : "auto",
				}}>
				<ChatHeader
					name={recipientName}
					status="online"
					avatar="/assets/svgs/backbutton.svg"
					url={recipientId}
				/>
				<hr />
			</div>

			{/* Chat area */}
			<div
				ref={chatContainerRef}
				onTouchStart={(e) => {
					if (isMobile) chatContainerRef.current.touchStartY = e.touches[0].clientY;
				}}
				onTouchMove={(e) => {
					if (!isMobile) return; // Only handle touch on mobile

					// Only handle touch move if we're at the bottom of chat
					const chatContainer = chatContainerRef.current;
					const threshold = 10; // 10px threshold for "at bottom"
					const isAtBottom =
						chatContainer.scrollTop >=
						chatContainer.scrollHeight - chatContainer.clientHeight - threshold;

					if (isAtBottom) {
						const touchStartY = chatContainerRef.current.touchStartY || 0;
						const touchY = e.touches[0].clientY;
						const deltaY = touchStartY - touchY;

						// Only close keyboard on upward touch movement (deltaY > 0 means moving up)
						if (deltaY > 0) {
							const activeElement = document.activeElement;
							if (
								activeElement &&
								(activeElement.tagName === "INPUT" ||
									activeElement.tagName === "TEXTAREA")
							) {
								activeElement.blur();
							}

							// Also blur any focused elements
							const inputs = document.querySelectorAll("input, textarea");
							inputs.forEach((input) => {
								if (input === activeElement) {
									input.blur();
								}
							});
						}
					}
				}}
				onTouchEnd={() => {
					if (isMobile && chatContainerRef.current) {
						chatContainerRef.current.touchStartY = 0;
					}
				}}
				style={{
					flex: 1,
					overflowY: "auto",
					padding: "1.5rem",
					background: "#fafafa",
					position: "relative",
					WebkitOverflowScrolling: "touch", // Better scroll on iOS
				}}>
				{messages.length > 0 ? (
					<>
						{messages.map((item) => (
							<ChatBubble
								key={`${item.time}_${item.id}`}
								isMe={item.isMe}
								type={item.type}
								content={item.content}
								time={item.time}
								isAI={item.isAI}
							/>
						))}
						{typingUsers.length > 0 && <TypingIndicator name={recipientName} />}
					</>
				) : (
					// ✅ Neon Logo Centered (Glass Morphism Card)
					<div
						style={{
							position: "absolute",
							top: "50%",
							left: "50%",
							transform: "translate(-50%, -50%)",
							width: "80%",
							maxWidth: "400px",
							borderRadius: "1rem",
							overflow: "hidden", // ensures blur doesn't overflow corners
							boxShadow: "0 4px 8px #b2adceff",
							textAlign: "center",
							userSelect: "none",
						}}>
						{/* Background image with blur */}
						<div
							style={{
								position: "absolute",
								inset: 0,
								backgroundImage:
									"linear-gradient(rgba(130, 127, 127, 0.4), rgba(168, 163, 163, 0.4)))",
								backgroundSize: "cover",
								backgroundPosition: "center",
								filter: "blur(1px)", // only background blurred
								zIndex: 0,
							}}
						/>

						{/* Foreground content */}
						<div
							style={{
								position: "relative",
								padding: "2rem",
								color: "white",
								zIndex: 1,
								backdropFilter: "blur(0px)", // text stays clear
							}}>
							<style>{`
                                @import url(//fonts.googleapis.com/css?family=Vibur);

                                .logo b {
                                    font: 400 2.5vh "Vibur";
                                    color: rgba(234, 227, 227, 1);
                                    text-shadow: 0 -40px 100px,
                                    0 0 2px,
                                    0 0 1em rgba(91, 73, 239, 1),
                                    0 0 0.5em rgba(91, 73, 239, 1),
                                    0 0 0.1em rgba(91, 73, 239, 1),
                                    0 6px 3px #000;
                                }
                                .logo b span {
                                    animation: blink linear infinite 2s;
                                }
                                .logo b span:nth-of-type(2) {
                                    animation: blink linear infinite 3s;
                                }
                                @keyframes blink {
                                    78% { color: inherit; text-shadow: inherit; }
                                    79% { color: #333; text-shadow: none; }
                                    80% { color: inherit; text-shadow: inherit; }
                                    81% { color: #333; text-shadow: none; }
                                    83% { color: inherit; text-shadow: inherit; }
                                    92% { color: #333; text-shadow: none; }
                                    92.5% { color: inherit; text-shadow: inherit; }
                                }
                                `}</style>

							<div className="logo">
								<b>
									TEXT <span>"HELLO" </span>TO <span>TALK </span>👇🏻
								</b>
							</div>
						</div>
					</div>
				)}
			</div>

			{/* Input */}
			<div
				style={
					isMobile
						? {
								// Mobile: Sticky positioning for keyboard handling
								flexShrink: 0,
								background: "#fff",
								zIndex: 10,
								position: "sticky",
								bottom: 0,
								marginTop: "auto",
						  }
						: {
								// Desktop: Normal flow
								flexShrink: 0,
								background: "#fff",
								zIndex: 10,
								position: "relative",
						  }
				}>
				<hr />
				<ChatInput
					sendMessage={sendMessage}
					onEnter={(msg) => sendMessage(msg, "text")}
					recipientId={recipientId}
					isDemo={true}
					isMobile={isMobile}
				/>
			</div>
		</div>
	);
};

/**
 * Page component for /demo/chat/[id].
 * Wraps DemoChatMain in DemoChatProvider, which provides context.
 */
export default function Page() {
	const { demoId } = useParams();
	console.log("page rendering...");

	return (
		<DemoChatProvider chatId={demoId} guest={true}>
			<DemoChatMain />
		</DemoChatProvider>
	);
}

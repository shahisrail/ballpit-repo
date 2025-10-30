"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { auth } from "../config/firebase";
import {
	onAuthStateChanged,
	setPersistence,
	browserLocalPersistence,
} from "firebase/auth";
import { SessionProvider, useSession } from "next-auth/react";
import { Spinner } from "../components/Spinner";

const AuthContext = createContext({});

const _AuthProvider = ({ children }) => {
	const [user, setUser] = useState(null);
	const [loading, setLoading] = useState(true);
	const [isHydrated, setIsHydrated] = useState(false);
	const [otpConfirm, setOtpConfirm] = useState(null);
	const { status, data: session } = useSession();
	const updateUser = (updatedFields) => {
		setUser((prevUser) => ({
			...prevUser,
			...updatedFields, // Merage updated fields into the existing user object
		}));
	};

	// Handle hydration
	useEffect(() => {
		setIsHydrated(true);
	}, []);

	useEffect(() => {
		const initializeAuthState = async () => {
			try {
				await setPersistence(auth, browserLocalPersistence);
				const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
					if (status === "authenticated" && session.user) {
						// Check if user data has already been fetched
						if (!user || user.uid !== session.user.id) {
							// Fetch user data and set session user
							const response = await fetch(`/api/users?id=${session.user.id}`, {
								method: "GET",
								headers: {
									"Content-Type": "application/json",
								},
							});
							const userData = await response.json();
							const sessionUser = {
								uid: session.user.id,
								email: session.user.email,
								displayName: session.user.name,
								photoURL: session.user.image,
								emailVerified: true,
								isAnonymous: false,
								main: userData.main,
								role: userData.role,
								coin: userData.coin,
								description: userData.description,
								gift: userData.gift,
								interests: userData.interests,
								hope: userData.hope,
								likes: userData.likes,
								name: userData.name,
								gender: userData.gender,
								interested: userData.interested,
								birthday: userData.birthday,
								notificationstate: userData.notificationstate,
								free: userData.free,
								providerData: [
									{
										providerId: "next-auth",
										...session.user,
									},
								],
							};
							setUser(sessionUser);
						}
					} else {
						setUser(null);
					}
					setLoading(false);
				});

				return () => unsubscribe();
			} catch (error) {
				console.error("Failed to set persistence:", error);
			}
		};

		initializeAuthState();
	}, [status, session]);

	// Don't render anything until hydration is complete to avoid hydration mismatch
	if (!isHydrated) {
		return null;
	}

	if (status === "loading" || loading) {
		return <Spinner />;
	}

	return (
		<AuthContext.Provider
			value={{ user, loading, otpConfirm, setOtpConfirm, updateUser }}>
			{children}
		</AuthContext.Provider>
	);
};

export const AuthProvider = ({ children }) => {
	return (
		<SessionProvider refetchOnWindowFocus={false}>
			<_AuthProvider>{children}</_AuthProvider>
		</SessionProvider>
	);
};

export const useAuth = () => useContext(AuthContext);

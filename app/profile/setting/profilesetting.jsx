import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../contexts/AuthProvider";
import {
	getStorage,
	ref,
	listAll,
	getDownloadURL,
	uploadBytes,
	deleteObject,
	getMetadata,
} from "firebase/storage";
import EditButton from "@/app/components/EditButton";
import PhotoGrid from "@/app/components/PhotoSelect/PhotoGrid";
import { Spinner } from "@/app/components/Spinner";
import { firestore } from "@/app/config/firebase";
import { doc, setDoc } from "firebase/firestore";
function getLastCharacterAsNumber(inputString) {
	if (typeof inputString !== "string") {
		console.error(
			"getLastCharacterAsNumber: inputString is not a string",
			inputString
		);
		return null; // Return null if inputString is not a string
	}

	// Extract the last character of the string
	const lastChar = inputString.charAt(inputString.length - 1);

	const number = parseInt(lastChar, 10);

	// Check if it's a valid number and return it, otherwise return null
	return isNaN(number) ? null : number;
}

const ProfileSetting = () => {
	const router = useRouter();
	const { user } = useAuth();
	const [mainNumber, setMainnumber] = useState(
		getLastCharacterAsNumber(user?.main ? user.main : "0")
	);
	const [photos, setPhotos] = useState(Array(6).fill(null)); // Initialize slots for photos
	const [loading, setLoading] = useState(true); // Track loading state
	const [error, setError] = useState(null); // Track error state

	const Interest = () => {
		router.push("/profile/interest");
	};

	const about = () => {
		router.push("/profile/about");
	};
	useEffect(() => {
		if (user && user.main) {
			setMainnumber(getLastCharacterAsNumber(user.main));
		}
	}, [user?.main]);

	useEffect(() => {
		if (user && user.uid) {
			fetchDefaultPhotos(user.uid); // Fetch default photos once user is available
		}
	}, [user, mainNumber]);

	const fetchDefaultPhotos = async (uid) => {
		try {
			const response = await fetch(`/api/avatar?all=1&id=${uid}`, {
				method: "GET",
				headers: {
					"Content-Type": "application/json",
				},
			});
			if (!response.ok) {
				throw new Error("Failed to fetch user data");
			}
			const data = await response.json();
			setPhotos(data.avatars);
			setMainnumber(data.main);
			sessionStorage.setItem("main", data.main);
			setLoading(false);
		} catch (err) {
			console.error("Error fetching media metadata:", err);
			setLoading(false);
		}
	};
	const handlePhotoAdd = async (index, file) => {
		setLoading(true);
		const storage = getStorage(); // Initialize Firebase Storage
		const fileName = `${user.uid}_${index}`; // Construct the file name
		const fileRef = ref(storage, `profileimages/${fileName}`);

		try {
			const newPhotos = [...photos];
			// Upload the file to Firebase Storage
			await uploadBytes(fileRef, file);

			// Get the download URL of the uploaded file
			const downloadUrl = await getDownloadURL(fileRef);
			const metadata = await getMetadata(fileRef);
			const type = metadata.contentType.startsWith("image") ? "image" : "video";

			newPhotos[index] = { downloadURL: downloadUrl, type: type };
			const main = sessionStorage.getItem("main");
			const useRef = doc(firestore, "photos", user.uid);
			await setDoc(
				useRef,
				{
					main: main,
					avatar: newPhotos,
				},
				{ merge: true }
			)
				.then(() => {
					console.log("Document successfully written!");
				})
				.catch((error) => {
					console.error("Error writing document: ", error);
				})
				.finally(() => {
					console.log("added success!");
				});
			setPhotos(newPhotos);
			// Update the local state with the final download URL
			setLoading(false);
		} catch (error) {
			console.error("Error uploading photo:", error.message);
			setLoading(false);
		}
	};

	const handlePhotoRemove = async (index) => {
		setLoading(true);
		const storage = getStorage(); // Initialize Firebase Storage
		const fileName = `${user.uid}_${index}`; // Construct the file name
		const fileRef = ref(storage, `profileimages/${fileName}`); // Reference to the file in Storage

		try {
			// Delete the file from Firebase Storage
			await deleteObject(fileRef);
			// Remove the photo from local state
			const newPhotos = [...photos];
			let nextMainIndex, newMainIndex;
			const main = sessionStorage.getItem("main");
			newPhotos[index] = null; // Set the removed photo to null
			if (String(index) === main) {
				nextMainIndex = newPhotos.findIndex((photo) => photo !== null);
				newMainIndex = nextMainIndex !== -1 ? nextMainIndex : 0;
			}

			const useRef = doc(firestore, "photos", user.uid);
			await setDoc(
				useRef,
				{
					main: String(index) === main ? String(newMainIndex) : main,
					avatar: newPhotos,
				},
				{ merge: true }
			)
				.then(() => {
					console.log("Document successfully written!");
				})
				.catch((error) => {
					console.error("Error writing document: ", error);
				})
				.finally(() => {
					console.log("added success!");
				});
			setPhotos(newPhotos);
			if (String(index) === main) {
				console.log("newMainIndex", newMainIndex);
				setMainnumber(newMainIndex);
			}
			setLoading(false);
		} catch (error) {
			console.error(`Error deleting photo ${fileName}:`, error.message);
		}
	};

	// Show loading spinner while photos are being fetched
	if (loading) {
		return <Spinner />;
	}

	// Show error message if there's an error
	if (error) {
		return <div className="text-red-500 text-center">{error}</div>;
	}

	return (
		<div className="w-full p-6 overflow-y-auto">
			<>
				<div className="flex items-center">
					<p className="font-bricolage text-lg">Interests</p>
					<p className="ml-2 font-mona-sans text-base text-Grey-500">
						({user && user.interests?.length} of 5 Added)
					</p>
				</div>
				<div className="mt-4 w-full">
					<div className="flex flex-wrap gap-2">
						{user &&
							user.interests.map((interest, index) => (
								<button
									key={interest.id || index}
									className={`flex items-center gap-2 px-3 py-2 rounded-full border mr-3
                                transition-colors duration-200`}>
									<span>{interest.emoji}</span>
									<span>{interest.name}</span>
								</button>
							))}
					</div>
				</div>
				<div className="mt-4 w-full">
					<EditButton text="Edit Interests" onClick={() => Interest()} />
				</div>
			</>
			<>
				<div className="flex flex-col mt-10">
					<p className="font-bricolage text-lg">About</p>
					<p className="text-lg font-mona-sans text-Grey-500">
						{user && user.description}
					</p>
				</div>
				<div className="mt-4 w-full">
					<EditButton text="Edit About" onClick={() => about()} />
				</div>
			</>
			<>
				<div className="flex items-center mt-10">
					<p className="font-bricolage text-lg">Photos</p>
					<p className="ml-2 font-mona-sans text-base text-Grey-500">
						({photos.filter((photo) => photo !== null).length} of 6 Added)
					</p>
				</div>
				<div className="w-full mt-4">
					<PhotoGrid
						photos={photos}
						onPhotoAdd={handlePhotoAdd}
						onPhotoRemove={handlePhotoRemove}
						mainNumber={mainNumber}
						setLoading={setLoading}
						user_id={user && user.uid}
					/>
				</div>
			</>
		</div>
	);
};

export default ProfileSetting;

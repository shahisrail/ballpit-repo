"use client";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { firestore, storage } from "@/app/config/firebase";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Spinner } from "@/app/components/Spinner";

import PhotoGrid from "../../../components/PhotoSelect/InitialPhotoGrid";
import { useAuth } from "@/app/contexts/AuthProvider";
import { doc, setDoc } from "firebase/firestore";

function SetAccount4() {
	const router = useRouter();
	const [photos, setPhotos] = useState(Array(6).fill(null));
	const { data: session } = useSession();
	const [loading, setLoading] = useState(false);

	const { user } = useAuth();
	// Load photos from sessionStorage when the component mounts
	useEffect(() => {
		const storedPhotos = localStorage.getItem("photos");
		if (storedPhotos) {
			// Load only serializable data from localStorage (downloadUrl and type)
			const parsedPhotos = JSON.parse(storedPhotos);
			const updatedPhotos = parsedPhotos.map((photo) =>
				photo
					? {
							downloadUrl: photo.downloadUrl,
							type: photo.type,
							file: null, // Keep file null initially (it will only exist in memory)
					  }
					: null
			);
			setPhotos(updatedPhotos);
		}
	}, []);

	// Handle adding a photo
	const handlePhotoAdd = (index, file) => {
		const reader = new FileReader();
		reader.onloadend = () => {
			const newPhotos = [...photos];
			const type = file.type.includes("image") ? "image" : "video";

			// Add the photo to the state (with the file object in memory)
			newPhotos[index] = {
				downloadUrl: reader.result, // Base64 string for preview
				type: type,
				file: file, // Keep the file object in memory
			};

			setPhotos(newPhotos);
			// Save only serializable data (excluding the file object) to localStorage
			const serializablePhotos = newPhotos.map((photo) =>
				photo
					? {
							downloadUrl: photo.downloadUrl,
							type: photo.type,
					  }
					: null
			);
			localStorage.setItem("photos", JSON.stringify(serializablePhotos));
		};

		reader.readAsDataURL(file); // Read the file as a base64 string
	};

	// Handle removing a photo
	const handlePhotoRemove = (index) => {
		const newPhotos = [...photos];
		newPhotos[index] = null; // Clear the slot
		setPhotos(newPhotos);

		// Update localStorage (excluding the file object)
		const serializablePhotos = newPhotos.map((photo) =>
			photo
				? {
						downloadUrl: photo.downloadUrl,
						type: photo.type,
				  }
				: null
		);
		localStorage.setItem("photos", JSON.stringify(serializablePhotos));
	};

	// Handle uploading photos to Firebase
	const handleUpload = async () => {
		const id = session.user.id;
		setLoading(true);
		if (!id) {
			console.error("User is not authenticated");
			return;
		}
		try {
			const uploadPromises = photos.map(async (photo, index) => {
				if (photo) {
					const fileName = `${id}_${index}`; // Create a unique file name
					const storageRef = ref(storage, `profileimages/${fileName}`);
					const type = photo.type;
					if (photo.file != null) {
						// Upload the file to Firebase Storage
						const snapshot = await uploadBytes(storageRef, photo.file);
						// Get the download URL for the uploaded file
						let downloadURL = await getDownloadURL(snapshot.ref);
						return { downloadURL, type };
					} else {
						const snapshot = await uploadBytes(storageRef, photo.downloadUrl);
						let downloadURL = await getDownloadURL(snapshot.ref);
						return { downloadURL, type };
					}
				}
				return null; // Skip empty slots
			});

			const downloadURLs = await Promise.all(uploadPromises);
			const main = sessionStorage.getItem("main");
			console.log(user.uid);
			const userRef = doc(firestore, "photos", user.uid);
			console.log(downloadURLs);
			await setDoc(
				userRef,
				{
					main: main,
					avatar: downloadURLs,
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
					console.log("upload success!");
				});

			// Proceed to the next page
			router.push("/setup/5");
		} catch (error) {
			console.error("Error uploading images:", error);
		}
	};

	if (loading) {
		return <Spinner />;
	}

	return (
		<>
			<h1>Add your best photos</h1>
			<p className="text-gray-600">
				Upload your favourite photos to grab the attention of potential matches and
				let your personality shine.
			</p>
			<p className="text-Primary-500 mb-6">
				{photos.filter(Boolean).length} of 6 selected
			</p>
			<div className="space-y-4 flex flex-col flex-grow h-[1vh] overflow-y-scroll px-2 py-1">
				<PhotoGrid
					photos={photos}
					onPhotoAdd={(index, file) => handlePhotoAdd(index, file)}
					onPhotoRemove={handlePhotoRemove}
				/>
			</div>

			<button
				className={`w-full py-3 px-4 rounded-full text-white font-medium flex items-end justify-center
    ${
					photos.filter(Boolean).length > 0
						? "bg-Primary-500 hover:bg-Primary-500 hover:opacity-90"
						: "bg-Primary-500 opacity-70 cursor-not-allowed"
				}`}
				disabled={photos.filter(Boolean).length === 0}
				onClick={handleUpload} // Call the upload function
			>
				Continue
			</button>
		</>
	);
}

export default SetAccount4;

"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { storage } from "@/app/config/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import Button from "@/app/components/Button";
import Header from "@/app/components/Header";
import { useSession } from "next-auth/react";
import { useNewNotification } from "@/app/contexts/NewNotificationProvider";

const PostStory = () => {
  const [slides, setSlides] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [posting, setPosting] = useState(false);
  const [selectedSlide, setSelectedSlide] = useState(null);
  const { data: session } = useSession();
  const { showNotification } = useNewNotification();

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setUploading(true);
      try {
        const storageRef = ref(storage, `story/${Date.now()}-${file.name}`);

        const snapshot = await uploadBytes(storageRef, file);

        const url = await getDownloadURL(snapshot.ref);
        setSlides([...slides, { image: url, text: "" }]);
      } catch (error) {
        console.error("Error uploading file:", error);
      } finally {
        setUploading(false);
      }
    }
  };

  const handleCaptionChange = (e) => {
    setSlides(
      slides.map((slide, index) => {
        if (index === selectedSlide) {
          return { ...slide, text: e.target.value };
        }
        return slide;
      })
    );
  };

  const handleSlideDelete = () => {
    setSlides(slides.filter((item, idx) => idx !== selectedSlide));
    setSelectedSlide(null);
  };

  const handlePost = async () => {
    if (slides.lenfth === 0) return;

    setPosting(true);
    try {
      const response = await fetch("/api/chat/story", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          author: session.user.id,
          slides: slides,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to post story");
      }

      showNotification("Your story was posted successfully.", "success");

      setSelectedSlide(null);
      setSlides([]);
    } catch (error) {
      showNotification(
        "There was some issues while posting your story.",
        "error"
      );
      console.error("Error posting story:", error);
    } finally {
      setPosting(false);
    }
  };

  if (!session.user?.id) return false;

  return (
    <>
      <Header text="New Story" routing="/chat/list" />
      <div className="flex flex-grow flex-col overflow-y-auto p-4 pb-0">
        <div className="w-full h-5  flex flex-grow flex-col mb-4">
          <div className="w-full h-full flex-grow text-center flex flex-col items-center justify-center">
            {selectedSlide !== null ? (
              <Image
                src={slides[selectedSlide].image}
                alt="Selected"
                width={300}
                height={300}
                className="max-h-96 w-auto object-contain"
              />
            ) : (
              <>
                <p>1. 📸 Upload your image or video</p>
                <p>2. ✍️ Select it and add your perfect caption 🎉</p>
              </>
            )}
          </div>
          <div className="w-full flex px-4 items-center">
            <input
              type="text"
              placeholder="Type your caption here..."
              value={slides[selectedSlide]?.text || ""}
              onChange={handleCaptionChange}
              className="flex flex-grow mr-2
        px-4 py-6 border border-gray-300 rounded-full 
        focus:outline-none focus:ring-2 focus:ring-Primary-500 max-h-10"
              autoFocus
            />
            <button
              onClick={handleSlideDelete}
              className="bg-red-600 border-none text-white px-2 rounded-full 
            text-4xl h-10 w-10 mb-0 hover:bg-red-800 active:bg-red-700 transition-colors 
            duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50"
            >
              <Image
                width={40}
                height={40}
                alt="delete"
                style={{
                  filter:
                    "invert(100%) sepia(0%) saturate(0%) hue-rotate(0deg) brightness(100%) contrast(100%)",
                }}
                src="https://www.svgrepo.com/show/502609/delete-1.svg"
              />
            </button>
          </div>
        </div>
        <div className="h-28 mt-1 px-4 py-2 flex overflow-x-auto gap-4 justify-start items-start whitespace-nowrap">
          <label
            className="h-full w-24 bg-Primary-800 flex-shrink-0 justify-center items-center 
          flex text-5xl border-dashed border-2 rounded-lg border-Primary-500 cursor-pointer"
          >
            {uploading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-Primary-500"></div>
              </div>
            ) : (
              <>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <Image
                  width={30}
                  height={30}
                  alt="upload"
                  style={{
                    filter:
                      "invert(40%) sepia(85%) saturate(3000%) hue-rotate(235deg) brightness(95%) contrast(95%)",
                  }}
                  src="https://www.svgrepo.com/show/488839/camera-add-photo.svg"
                />
              </>
            )}
          </label>
          {slides.map((slide, index) => (
            <div
              key={index}
              className="h-full w-24 bg-Primary-800 flex-shrink-0 justify-center items-center
          flex text-5xl rounded-lg cursor-pointer"
              onClick={() => setSelectedSlide(index)}
            >
              <Image
                src={slide.image}
                alt={`Slide ${index + 1}`}
                width={300}
                height={300}
                className="w-auto object-contain max-h-24"
              />
            </div>
          ))}
        </div>
      </div>
      <div className="w-full p-4">
        <Button isLoading={posting} type="primary" full onClick={handlePost}>
          Post
        </Button>
      </div>
    </>
  );
};

export default PostStory;

"use client";

import { useParams } from "next/navigation";
import ChatHeader from "../../common/ChatHeader";
import { ChatInput } from "../..//[id]/page";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { firestore, Firestore } from "@/app/config/firebase";
import {
  collection,
  doc,
  getDoc,
  where,
  query,
  getDocs,
} from "firebase/firestore";
import { useChat } from "@/app/contexts/ChatProvider";

const StoryPage = () => {
  const { id } = useParams();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [slides, setSlides] = useState([]);
  const progressRef = useRef(0);
  const [authorName, setAuthorName] = useState("");
  const [authorAvatar, setAuthorAvatar] = useState("");

  useEffect(() => {
    const fetchStoryData = async () => {
      const docRef = doc(firestore, "stories", id);
      const _doc = await getDoc(docRef);
      const data = _doc.data();
      setSlides(
        data.slides.map((item, idx) => ({
          id: idx + 1,
          src: item.image,
          alt: `Story ${idx + 1}`,
          content: data.slides[idx].text,
        }))
      );

      const authorId = data.author;
      const authorCollection = collection(firestore, "users");
      const q = query(authorCollection, where("uid", "==", authorId));
      const authorDoc = await getDocs(q);
      const { name, main } = authorDoc.docs[0].data();
      setAuthorName(name);
      setAuthorAvatar(authorId);
    };
    fetchStoryData();
  }, []);

  const goToNextSlide = () => {
    progressRef.current = 0;
    setProgress(0);
    setCurrentSlide((prev) => {
      if (prev === slides.length - 1) {
        return 0;
      }
      return prev + 1;
    });
  };

  useEffect(() => {
    if (!isPlaying) return;

    const STORY_DURATION = 5000;
    const INTERVAL_DELAY = 100;
    const INCREMENT = (100 * INTERVAL_DELAY) / STORY_DURATION;

    const interval = setInterval(() => {
      progressRef.current += INCREMENT;
      setProgress(progressRef.current);

      if (progressRef.current >= 100) {
        goToNextSlide();
      }
    }, INTERVAL_DELAY);

    return () => clearInterval(interval);
  }, [currentSlide, isPlaying]);
  return (
    <>
      <ChatHeader
        name={authorName || "Anonymous"}
        status="online"
        avatar="/assets/svgs/backbutton.svg"
        url={authorAvatar}
      />
      <hr />
      <div className="relative h-full overflow-hidden">
        {/* Progress bars */}
        <div className="absolute top-4 left-4 right-4 z-10 flex gap-1">
          {slides.length > 0 &&
            slides.map((_, index) => (
              <div
                key={index}
                className="h-1 flex-1 bg-[#ffffff33] rounded-full overflow-hidden"
              >
                <div
                  className="h-full bg-white transition-all duration-100"
                  style={{
                    width: `${
                      index === currentSlide
                        ? progress
                        : index < currentSlide
                        ? "100"
                        : "0"
                    }%`,
                  }}
                />
              </div>
            ))}
        </div>

        {/* Images with slide effect */}
        <div className="relative h-full bg-black">
          {slides.length > 0 &&
            slides.map((image, index) => (
              <div
                key={image.id}
                className={`absolute inset-0 w-full h-full transition-transform duration-300 ease-in-out ${
                  index === currentSlide
                    ? "translate-x-0"
                    : index < currentSlide
                    ? "-translate-x-full"
                    : "translate-x-full"
                }`}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  className="object-contain"
                  priority={index === currentSlide}
                  fill
                />
                <div className="absolute bottom-16 left-1/2 -translate-x-1/2 w-[90%] max-w-md">
                  <div className="bg-black/50 backdrop-blur-sm px-6 py-3 rounded-xl">
                    <p className="text-white text-center text-lg">
                      {image.content}
                    </p>
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </>
  );
};

export default StoryPage;

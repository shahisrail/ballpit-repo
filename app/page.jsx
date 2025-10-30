"use client";
import { useEffect, useState } from "react";
import ProgressIndicator from "./components/ProgressIndicator";
import OnboardingButtons from "./onboard/Buttons";
import ChoiceModal from "./auth/selectmethod/page";
import Image from "next/image";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

function OnBoard() {
  const [currentScreen, setCurrentScreen] = useState(-1); // Start with loading screen (-1)
  const [choiceModalVisible, setChoiceModalVisible] = useState(false);
  const [visibleScreen, setVisibleScreen] = useState(-1); // Smooth transition state
  const { status } = useSession();
  const router = useRouter();

  // Define the content for each slide
  const screenContent = [
    {
      id: 0,
      image: "https://images.pexels.com/photos/22944340/pexels-photo-22944340/free-photo-of-a-woman-wearing-sunglasses.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2",
      title: (
        <>
          Connect{" "}
          <span className="text-white">
            with those who truly care.
          </span>
        </>
      ),
    },
    {
      id: 1,
      image: "/assets/images/p-1.jpg",
      title: (
        <>
          Find{" "}
          <span className="text-white">
            your vibe, join your tribe.
          </span>
        </>
      ),
    },
    {
      id: 2,
      image: "/assets/images/p-2.jpg",
      title: (
        <>
          The{" "}
          <span className="text-white">place where it’s all about YOU.</span>
        </>
      ),
    },
  ];

  // Automatically transition after 3 seconds for the loading screen
  useEffect(() => {
    const loadingTimeout = setTimeout(() => {
      setCurrentScreen(0); // Set the current screen to the first slide
    }, 3000);

    return () => clearTimeout(loadingTimeout); // Cleanup timeout on unmount
  }, []);

  // Smoothly reveal the new screen with a fade-in effect
  useEffect(() => {
    if (currentScreen >= 0) {
      const transitionTimeout = setTimeout(() => {
        setVisibleScreen(currentScreen); // Update the visible screen
      }, 200); // Delay for fade effect

      return () => clearTimeout(transitionTimeout); // Cleanup timeout on unmount
    }
  }, [currentScreen]);

  // Automatically transition the carousel every 3 seconds (only after the loading screen)
  useEffect(() => {
    if (currentScreen >= 0) {
      const interval = setInterval(() => {
        setCurrentScreen((prev) => (prev + 1) % screenContent.length); // Loop through slides
      }, 3000);

      return () => clearInterval(interval); // Cleanup interval on unmount
    }
  }, [currentScreen]);

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/swipe");
    }
  }, [status]);

  const handleBtnClicked = () => {
    setChoiceModalVisible(true);
  };

  return (
    <div className="flex overflow-hidden flex-col w-full max-w-[528px]">
      {/* Loading Page */}
      {currentScreen === -1 && (
        <div
          className={`absolute left-0 top-0 flex flex-col justify-center px-16 mx-auto min-h-[100vh] bg-indigo-600 w-full transition-opacity duration-1000 ${visibleScreen === -1 ? "opacity-100" : "opacity-0"
            }`}
        >
          <Image
            loading="lazy"
            src="/assets/svgs/ballpitt.svg"
            alt="Hero section decorative image"
            className="object-contain w-full aspect-[5.75] animate-fade-in-right"
            width="256"
            height="40"
          />
        </div>
      )}

      {/* Dynamic Panels (Carousel) */}
      {currentScreen >= 0 && (
        <div
          className={`relative flex flex-col w-full h-full aspect-[0.462] transition-opacity duration-1000 ${visibleScreen === currentScreen ? "opacity-100" : "opacity-0"
            }`}
        >
          {/* Common Gradient Overlay */}
          <div
            className="absolute left-0 inset-x-0 z-10 h-[135%]"
            style={{
              background:
                "radial-gradient(950% 70% at 200% -4.78%, rgba(91, 73, 239, 0.1) 62.31%, rgb(91, 73, 239) 86.59%)",
            }}
          />

          {/* Sliding Background Images */}
          <div
            className="absolute inset-0 flex transition-transform duration-1000 ease-in-out"
            style={{
              transform: `translateX(-${currentScreen * 100}%)`, // Slide images
            }}
          >
            {screenContent.map((screen) => (
              <img
                key={screen.id}
                loading="lazy"
                src={screen.image}
                alt=""
                className="w-full h-full object-cover flex-shrink-0"
              />
            ))}
          </div>

          {/* Fixed Content (Progress Bar, Title Carousel, Buttons) */}
          <div className="absolute z-30 bottom-10 left-6 right-6">
            {/* Progress Bar */}
            <div className="flex gap-2 items-start self-start mb-4">
              {screenContent.map((screen, index) => (
                <ProgressIndicator
                  key={screen.id}
                  progress={currentScreen === index ? 100 : 0}
                  color="bg-orange-200"
                />
              ))}
            </div>

            {/* Sliding Title Carousel */}
            <div
              className="relative flex w-full transition-transform duration-1000 ease-in-out flex-no-wrap mr-5"
              style={{
                transform: `translateX(-${currentScreen * 105}%)`, // Slide titles
              }}
            >
              {screenContent.map((screen) => (
                <div
                  className="min-w-full md:mr-10 mr-7 "
                  key={screen.id}
                >
                  <h1 className=" text-5xl font-semibold tracking-tighter leading-10 sm:max-w-xs md:max-w-md lg:max-w-lg  mb-4 text-[#FFDEBE] flex-shrink-0 w-full">
                    {screen.title}
                  </h1>
                </div>
              ))}
            </div>


            {/* Buttons */}
            <OnboardingButtons onClick={handleBtnClicked} />
          </div>
        </div>
      )}

      {/* Choice Modal */}
      <ChoiceModal
        visible={choiceModalVisible}
        setChoiceModalVisible={setChoiceModalVisible}
      />
    </div>
  );
}

export default OnBoard;

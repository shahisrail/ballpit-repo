import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import AIChatBubble from "./AIChatBubble";
import Modal from "../components/Modal";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "@/app/config/firebase";
import { useAuth } from "../contexts/AuthProvider";

const ChipItem = (props) => {
  const { active, children, onClick } = props;
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-full border mr-3 mb-2
                  ${active
          ? "bg-Grey-800 text-Primary-500 border-Primary-500 transition-colors duration-200"
          : "bg-white text-gray-800 border-gray-200"
        }`}
    >
      <span>{children}</span>
    </button>
  );
};

const CONSTS = {
  PERSONALITY: {
    FRIENDLY: "friendly",
    PROFESSIONAL: "professional",
    CASUAL: "casual",
    ENERGIC: "energetic",
  },
  INACTIVITY: {
    ONE_WEEK: "1w",
    TWO_WEEKS: "2w",
    THREE_WEEKS: "3w",
    ONE_MONTH: "1m",
  },
  RESPONSE: {
    TWO_MINS: "2m",
    FIVE_MINS: "5m",
    TEN_MINS: "10m",
    FIFTEEN_MINS: "15m",
    TWENTY_MINS: "20m",
    ONE_HOUR: "1h",
  },
};

const Tab1 = () => {
  const [images, setImages] = useState([]); // Change image to an array
  const [enablePersona, setEnablePersona] = useState(false);
  const [shareImage, setShareImage] = useState(false);
  const [personality, setPersonality] = useState("");
  const [extraPrompt, setExtraPrompt] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [inactivityTimeout, setInactivityTimeout] = useState(
    CONSTS.INACTIVITY.ONE_WEEK
  );
  const [responseTimeout, setResponseTimeout] = useState(
    CONSTS.RESPONSE.FIVE_MINS
  );
  const { data: session } = useSession();
  const { user } = useAuth();
  const [isGuest, setIsGuest] = useState(false);

  // Check if user is a guest
  useEffect(() => {
    if (user) {
      console.log("userrrr: ", user)
      const isUserGuest = user.role === "0" || user.role === 0;
      setIsGuest(isUserGuest);

      // If user is a guest, disable persona
      if (isUserGuest) {
        setEnablePersona(false);
      }
    }
  }, [user]);

  // Load initial config from database
  useEffect(() => {
    const loadConfig = async () => {
      try {
        const response = await fetch(`/api/users/persona?id=${user.uid}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });
        const data = (await response.json()) || {};
        if (data) {
          setPersonality(data.personality || "");
          setExtraPrompt(data.extraPrompt || "");
          setEnablePersona(data.enablePersona || false);
          setInactivityTimeout(
            data.inactivityTimeout || CONSTS.INACTIVITY.ONE_WEEK
          );
          setResponseTimeout(data.responseTimeout || CONSTS.RESPONSE.FIVE_MINS);
          setShareImage(data.shareImage || false);
          setImages(data.images || []);
        } else {
          setModalOpen(true);
        }
      } catch (err) {
        console.log(err);
      }
    };

    if (user?.uid) {
      loadConfig();
    }
  }, [user]);

  const savePersonaSettings = async (setting) => {
    try {
      console.log("heyy: ", setting);
      const res = await fetch(`/api/users/persona?id=${user.uid}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(setting),
      });
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    if (personality) {
      console.log("person")

      const personaSetting = {
        personality,
        extraPrompt,
        enablePersona,
        inactivityTimeout,
        responseTimeout,
        shareImage,
        images,
      };
      savePersonaSettings(personaSetting);
    }
  }, [
    enablePersona,
    shareImage,
    personality,
    extraPrompt,
    inactivityTimeout,
    responseTimeout,
    images,
  ]);

  const uploadToFirebase = async (file) => {
    try {
      const storageRef = ref(
        storage,
        `medias/${file.name}-${Math.round(Math.random() * 10000000)}`
      );
      const snapshot = await uploadBytes(storageRef, file);

      const downloadURL = await getDownloadURL(snapshot.ref);

      return downloadURL;
    } catch (e) {
      console.error("Error uploading file:", e);
      throw e;
    }
  };

  const handleImageChange = (event) => {
    const files = Array.from(event.target.files);
    const imagePromises = files.map(async (file) => {
      const mediaType = file.type.split("/")[0];
      const url = await uploadToFirebase(file);
      switch (mediaType) {
        case "video":
          return {
            type: "video",
            url,
          };
        case "image":
          return {
            type: "image",
            url,
          };
        default:
          return {};
      }
    });
    Promise.all(imagePromises).then((results) => {
      setImages((prevImages) => [...prevImages, ...results]);
    });
  };

  const removeImage = (index) => {
    setImages((prevImages) => prevImages.filter((_, i) => i !== index));
  };

  return (
    <>
      <div className="p-6 w-full overflow-y-auto">
        {/* Switch for enabling AI Persona */}
        <div className="flex w-full justify-between items-center mb-4">
          <div>
            <p className="font-bricolage text-lg">Enable AI Persona</p>
            <p className="text-gray-600 text-sm">
              Allow AI to respond while you are offline
            </p>
          </div>
          <label className="relative inline-flex cursor-pointer">
            <input
              type="checkbox"
              className="sr-only peer"
              checked={enablePersona}
              onChange={() => setEnablePersona(!enablePersona)}
              disabled={isGuest}
            />
            <div
              className={`w-11 h-6 bg-gray-200 rounded-full peer 
                peer-focus:ring-2 peer-focus:ring-Primary-500 
                dark:peer-focus:ring-Primary-500 
                peer-checked:after:translate-x-full 
                peer-checked:after:border-white 
                after:content-[''] after:absolute after:top-0.5 
                after:left-[2px] after:bg-white after:border-gray-300 
                after:border after:rounded-full after:h-5 after:w-5 
                after:transition-all
                dark:border-gray-600 
                ${enablePersona
                  ? "peer-checked:bg-Primary-500"
                  : "peer-checked:bg-gray-400"
                }
                ${isGuest ? "opacity-50 cursor-not-allowed" : ""}`}
            ></div>
          </label>
        </div>

        {/* Guest notice */}
        {isGuest && (
          <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-800">
            <p className="text-sm font-medium">AI Persona is only available for hosts</p>
            <p className="text-xs">Upgrade your account to use this feature</p>
          </div>
        )}

        <p className="font-bricolage text-lg">AI Personality</p>
        <p className="text-gray-600 text-base">
          Select the personality of your AI Persona
        </p>
        <div className="relative">
          <select
            className="mt-2 w-full px-6 py-2 h-16 rounded-full 
            border-[1px] border-Grey-600 
            hover:border-Primary-400 focus:border-Primary-400 focus:ring-2 focus:ring-Primary-200
            appearance-none cursor-pointer
            font-mona-sans text-base text-Grey-600
            bg-white transition-all duration-200 ease-in-out"
            value={personality}
            onChange={(e) => setPersonality(e.target.value)}
          >
            <option value="" disabled hidden>
              Select Option
            </option>
            <option value={CONSTS.PERSONALITY.FRIENDLY}>
              Friendly & Helpful
            </option>
            <option value={CONSTS.PERSONALITY.PROFESSIONAL}>
              Professional & Formal
            </option>
            <option value={CONSTS.PERSONALITY.CASUAL}>Casual & Relaxed</option>
            <option value={CONSTS.PERSONALITY.ENERGIC}>
              Energetic & Enthusiastic
            </option>
          </select>
          <div className="absolute inset-y-0 right-6 mt-2 flex items-center pointer-events-none">
            <svg
              className="h-5 w-5 text-Grey-600 transition-colors duration-200"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M5 7.5L10 12.5L15 7.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        <>
          <p className="font-bricolage text-lg mt-10">
            AI Personality Description
          </p>
          <p className="text-gray-600 text-base">
            Describe the personality of your AI Persona. The more unique you
            make your prompt, the more unique your AI will be
          </p>
          <div
            className={`w-full h-40 pr-1 pb-1 pl-2 pt-1.5 mt-2
                      border-[1.2px] rounded-2xl resize-none 
                      focus-within:border-purple-500 text-gray-700
                      focus:border-Primary-400 border-Grey-700`}
          >
            <textarea
              value={extraPrompt}
              onChange={(e) => setExtraPrompt(e.target.value)}
              placeholder="Type something..."
              className="w-full h-full pr-1 pb-1 pl-2 pt-1.5 resize-none focus:outline-none text-gray-700"
            />
          </div>
        </>
        <>
          <div className="w-full mt-10">
            <p className="font-bricolage text-lg">
              Inactivity Period before Auto-chat Disables
            </p>
            <p className="text-gray-600 text-base">
              Select your preferred intervals for your AI's response to people's
              messages
            </p>
          </div>
          <div className="w-full mt-2 flex flex-wrap">
            <ChipItem
              onClick={() => setInactivityTimeout(CONSTS.INACTIVITY.ONE_WEEK)}
              active={inactivityTimeout === CONSTS.INACTIVITY.ONE_WEEK}
            >
              1 Week
            </ChipItem>
            <ChipItem
              onClick={() => setInactivityTimeout(CONSTS.INACTIVITY.TWO_WEEKS)}
              active={inactivityTimeout === CONSTS.INACTIVITY.TWO_WEEKS}
            >
              2 Week
            </ChipItem>


            <ChipItem
              onClick={() =>
                setInactivityTimeout(CONSTS.INACTIVITY.THREE_WEEKS)
              }
              active={inactivityTimeout === CONSTS.INACTIVITY.THREE_WEEKS}
            >
              3 Week
            </ChipItem>
            <ChipItem
              onClick={() => setInactivityTimeout(CONSTS.INACTIVITY.ONE_MONTH)}
              active={inactivityTimeout === CONSTS.INACTIVITY.ONE_MONTH}
            >
              1 Month
            </ChipItem>
          </div>
        </>
        <>
          <div className="w-full mt-10">
            <p className="font-bricolage text-lg">Response Frequency</p>
            <p className="text-gray-600 text-base">
              Select your preferred intervals for your AI's response to people's
              messages
            </p>
          </div>
          <div className="w-full mt-2 flex flex-wrap">
            <ChipItem
              onClick={() => setResponseTimeout(CONSTS.RESPONSE.TWO_MINS)}
              active={responseTimeout === CONSTS.RESPONSE.TWO_MINS}
            >
              2 Mins
            </ChipItem>
            <ChipItem
              onClick={() => setResponseTimeout(CONSTS.RESPONSE.FIVE_MINS)}
              active={responseTimeout === CONSTS.RESPONSE.FIVE_MINS}
            >
              5 Mins
            </ChipItem>
            <ChipItem
              onClick={() => setResponseTimeout(CONSTS.RESPONSE.TEN_MINS)}
              active={responseTimeout === CONSTS.RESPONSE.TEN_MINS}
            >
              10 Mins
            </ChipItem>
            <ChipItem
              onClick={() => setResponseTimeout(CONSTS.RESPONSE.FIFTEEN_MINS)}
              active={responseTimeout === CONSTS.RESPONSE.FIFTEEN_MINS}
            >
              15 Mins
            </ChipItem>
            <ChipItem
              onClick={() => setResponseTimeout(CONSTS.RESPONSE.TWENTY_MINS)}
              active={responseTimeout === CONSTS.RESPONSE.TWENTY_MINS}
            >
              20 Mins
            </ChipItem>
            <ChipItem
              onClick={() => setResponseTimeout(CONSTS.RESPONSE.ONE_HOUR)}
              active={responseTimeout === CONSTS.RESPONSE.ONE_HOUR}
            >
              1 Hr
            </ChipItem>
          </div>
        </>
        <>
          <div className="w-full flex justify-center items-center mt-10">
            <div>
              <p className="font-bricolage text-lg">
                Allow AI Share my Images and Videos
              </p>
              <p className="text-gray-600 text-base">
                Let AI share your Images and Videos in chat conversations. This
                helps boost trust & engagement
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer h-6">
              <input
                checked={shareImage}
                onChange={(e) => setShareImage(e.target.checked)}
                type="checkbox"
                className="sr-only peer"
              />
              <div
                className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer 
                            peer-checked:after:translate-x-full peer-checked:after:border-white 
                            after:content-[''] after:absolute after:top-0.5 after:left-0.5 
                            after:bg-white after:border-gray-300 after:border after:rounded-full 
                            after:h-5 after:w-5 after:transition-all peer-checked:bg-[#65c466]"
              ></div>
            </label>
          </div>
          <div className="flex flex-col w-full mt-4">
            <div className="flex w-full items-center">
              <p className="font-bricolage text-lg">AI Gallery</p>
              <p className="text-[1rem] text-gray-600 ml-2">
                ({images.length} Uploaded)
              </p>
            </div>
            <p className="text-[1rem] text-gray-600">
              These images and videos will not be used to train AI or for any
              other purposes other than sharing with people in your chats
            </p>
          </div>

          {/* <div className="flex flex-col items-center space-y-4 p-4"> */}
          <div className="grid grid-cols-2 gap-4 pl-2 mt-3">
            {images.map((image, index) => (
              <div key={index} className="relative">
                {image.type === "video" ? (
                  <>
                    <video
                      src={image.url}
                      autoPlay
                      alt={`Uploaded ${index}`}
                      className="w-48 h-48 object-cover rounded-[20px] shadow-md cursor-pointer "
                    />
                    <button
                      onClick={() => removeImage(index)} // Optional close icon for accessibility
                      className="absolute -top-2 right-3 w-7 h-7 border-[5px] border-white bg-black  rounded-full flex items-center justify-center text-white"
                    >
                      ×
                    </button>
                  </>
                ) : image.type === "image" ? (
                  <>
                    <img
                      src={image.url}
                      alt={`Uploaded ${index}`}
                      className="w-48 h-48 object-cover rounded-[20px] shadow-md cursor-pointer "
                    />
                    <button
                      onClick={() => removeImage(index)} // Optional close icon for accessibility
                      className="absolute -top-2 right-3 w-7 h-7 border-[5px] border-white bg-black  rounded-full flex items-center justify-center text-white"
                    >
                      ×
                    </button>
                  </>
                ) : (
                  <></>
                )}
              </div>
            ))}
          </div>
          <label
            className={`${images.length >= 4
              ? "pointer-events-none opacity-50 cursor-not-allowed"
              : "cursor-pointer"
              } w-full mt-2 py-3 px-4 rounded-full text-Primary-500 font-medium flex items-end justify-center items-center bg-Primary-800 hover:opacity-90`}
            htmlFor="file-input"
          >
            <img src="/assets/svgs/upload.svg" className="mr-2" />
            Upload Your Media
          </label>
          <input
            id="file-input"
            type="file"
            accept="image/*, video/*"
            className="hidden"
            onChange={handleImageChange}
            multiple // Allow multiple file selection
          />
        </>
      </div>
      <Modal noCloseButton animationDuration={500} isOpen={modalOpen}>
        <div className="w-full px-6 pt-10">
          <p className="font-bricolage text-3xl">
            Identify messages by your AI persona
          </p>
          <p className="mt-2 font-mona-sans text-lg text-Grey-500">
            Messages generated by AI will feature an AI icon next to the
            timestamp. Rest assured, only you will be able to see this icon,
            allowing you to easily identify which messages are AI-generated.
          </p>
          <div className="w-full mt-6 bg-Primary-800 rounded-[40px] p-6">
            <AIChatBubble
              className="mb-6"
              modal
              time={Date.now()}
              content="This is an AI message example"
            />
            <AIChatBubble
              isMe
              time={Date.now()}
              content="This is another AI-Generated message example"
            />
          </div>
          <button
            onClick={() => setModalOpen(false)}
            className="w-full mt-6 font-mona-sans bg-Primary-500 text-white h-16 text-base rounded-full"
          >
            Continue
          </button>
        </div>
      </Modal>
    </>
  );
};

export default Tab1;

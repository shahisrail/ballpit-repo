"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Modal from "@/app/components/Modal";

function SetAccount6() {
  const router = useRouter();
  const [selectedOption, setSelectedOption] = useState(""); // Stores the selected role
  const [hoveredOption, setHoveredOption] = useState(""); // Tracks hovered option
  const [hostId, setHostId] = useState(""); // Stores host ID input
  const [show, setShow] = useState(false);
  const [role, setRole] = useState(null); // ✅ Ensure state tracks session role
  let hostIdError = hostId !== "098125" && hostId !== "";

  const onClose = () => {
    setShow(false);
  };

  const options = [
    {
      label: "I want to be a Guest 🌿",
      description: "Unwind, connect, and feel loved. It's all about you.",
      role: "0" 
    },
    {
      label: "I want to be a Host 🎤",
      description:
        "Make people feel welcome and create meaningful connections for guests.",
      role: "1"
    },
  ];

  useEffect(() => {
    // ✅ Retrieve the selected role from sessionStorage on mount
    const storedRole = sessionStorage.getItem("role");
    if (storedRole !== null) {
      setRole(storedRole); // ✅ Store role as state
      setSelectedOption(options.find(opt => opt.role === storedRole)?.label || "");
    }
  }, []);

  return (
    <div>
      <h1>What do you want to become?</h1>
      <p className="text-gray-600 mt-4">Select your preferred role.</p>

      <div className="space-y-4 flex flex-col flex-grow mt-4 relative">
        {options.map((option) => (
          <label
            key={option.label}
            className="flex relative items-center gap-2 p-3 border border-gray-300 rounded-full cursor-pointer hover:border-Primary-500 transition-colors"
            onMouseEnter={() => setHoveredOption(option.label)}
            onMouseLeave={() => setHoveredOption("")}
          >
            <input
              type="radio"
              name="role-type"
              value={option.role}
              checked={role === option.role}
              onChange={(e) => {
                setSelectedOption(option.label);
                sessionStorage.setItem("role", e.target.value);
                setRole(e.target.value); // ✅ Update role in state
              }}
              className="w-4 h-4 text-Primary-500 border-gray-300 focus:ring-Primary-500"
            />
            <span className="text-gray-700">{option.label}</span>

            {hoveredOption === option.label && (
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 px-4 py-2 bg-[#6c5ce0] text-white text-sm rounded-lg shadow-xl z-10 animate-fadeIn min-w-[400px] max-w-[400px] break-words">
                {option.description}
              </div>
            )}
          </label>
        ))}
      </div>
      <button
        className={`absolute bottom-[1.5rem] w-[87%] py-3 px-4 rounded-full text-white font-medium flex items-end justify-center
          ${selectedOption
            ? "bg-Primary-500 hover:opacity-90"
            : "bg-Primary-500 opacity-70 cursor-not-allowed"
          }`}
        disabled={!selectedOption}
        onClick={() => setShow(true)}
      >
        Continue
      </button>

      <Modal
        isOpen={show}
        overlayClassName="animate-slideUp"
        noCloseButton={true}
        className="rounded-t-[32px]"
        onClose={onClose}
      >
        <div className="flex flex-col px-6 pt-8 max-w-[600px]">
          {role === "1" && ( // ✅ Ensure role is compared as string
            <input
              type="text"
              placeholder="Enter your host id."
              value={hostId}
              onChange={(e) => setHostId(e.target.value)}
              className={`pl-6 pr-12 w-full py-[17px] px-[17px] border-2 ${hostIdError ? "border-red-500" : "border-[#E5E5E5]"
                } rounded-[29px] text-base text-left focus:border-[#7C5CFC] focus:outline-none`}
            />
          )}
          <div className="flex flex-col justify-center items-center py-1 w-20 min-h-[80px] rounded-[999px]">
            <img
              loading="lazy"
              src="https://firebasestorage.googleapis.com/v0/b/ballpittdev.firebasestorage.app/o/assets%2Fvalentine_love_padlock.webp?alt=media&token=9c9ddaf8-c5cc-4793-a9a4-4d1040e0ceb5"
              alt="Send a Gift to unlock chat"
              className="object-contain w-full aspect-square scale-150"
            />
          </div>
          <div className="flex flex-col mt-6 w-full">
            <h1 className="text-[32px]">Really want this choice?</h1>
            <p className="text-gray-600 text-[1.15rem]">
              Your choice is final—once you select a role, it can't be changed. Are you sure about your decision?
            </p>
          </div>
          <div className="flex flex-grow justify-around mt-5">
            <button
              className="w-[45%] bg-[#e1e1e2] text-black py-4 rounded-full text-base font-medium mb-4 hover:opacity-90 transition-opacity duration-200"
              onClick={onClose}
            >
              No, I'm not ready
            </button>
            <button
              className="w-[45%] bg-Primary-500 text-white py-4 rounded-full text-base font-medium mb-4 hover:opacity-90 transition-opacity duration-200"
              onClick={() => {
                if (hostId === "098125" && role === "1") {
                  router.push("/setup/1");

                } else if (role === "0") {
                  router.push("/setup/1")
                }
              }}
            >
              Yes, I got it
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default SetAccount6;

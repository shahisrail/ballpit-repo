"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function SetAccount5() {
  const [description, setDescription] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const router = useRouter();
  useEffect(() => {
    const desc = sessionStorage.getItem("description");
    if(desc) {
      setDescription(desc)
    }
  }, [])
  return (
    <>
      <h1>Describe yourself</h1>
      <p className="text-gray-600">
        Talk a bit about yourself, share your interests and hobbies to help
        others know you better and improve your chances of finding a match!
      </p>

      <div className="space-y-4 flex flex-col flex-grow">
        <div
          className={`w-full h-40 pr-1 pb-1 pl-2 pt-1.5 border-[1.2px] rounded-2xl resize-none focus-within:border-purple-500 text-gray-700`}
          style={{ borderColor: isFocused ? "#5b49ef" : "#e5e7eb" }}
        >
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Type something..."
            className="w-full h-full pr-1 pb-1 pl-2 pt-1.5 resize-none focus:outline-none text-gray-700"
            onFocus={() => setIsFocused(true)} // Set focus state to true
            onBlur={() => setIsFocused(false)} // Reset focus state to false
          />
        </div>
      </div>
      <button
        className={`w-full py-3 px-4 rounded-full text-white font-medium flex items-end justify-center
              ${
                description.length > 0
                  ? "bg-Primary-500 hover:bg-Primary-500 hover:opacity-90"
                  : "bg-Primary-500 opacity-70 cursor-not-allowed"
              }`}
        disabled={!description.length > 0}
        // onClick={Next}
        onClick={() => {router.push("/setup/6"); sessionStorage.setItem("description", description)}}
      >
        Continue
      </button>
    </>
  );
}

export default SetAccount5;

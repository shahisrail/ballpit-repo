"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OptionButton from "../../../components/OptionButton";
import { set } from "firebase/database";

function SetAccount3() {
  const router = useRouter();
  const [selectedOption, setSelectedOption] = useState("");
  const options = [
    "I'm a Man",
    "I'm a Woman",
  ];

  useEffect(() => {
    const birth = sessionStorage.getItem("gender");
    if(birth) {
      setSelectedOption(birth == "true" ? "I'm a Man" : "I'm a Women");
    }
  }, [])

  return (
    <>
      <h1>What do you identify as?</h1>
      <p className="text-gray-600">We'd love to know how you identify! Please share your gender with us.</p>

      <div className="space-y-4 flex flex-col flex-grow">
        {options.map((option) => (
          <OptionButton
            key={option}
            option={option}
            selected={selectedOption}
            onChange={setSelectedOption}
          />
        ))}
      </div>

      <button
        className={`w-full py-3 px-4 rounded-full text-white font-medium flex items-end justify-center
              ${selectedOption
            ? "bg-[#5B49EF] hover:opacity-90"
            : "bg-[#5B49EF] opacity-70 cursor-not-allowed"
          }`}
        disabled={!selectedOption}
        onClick={() => { router.push("/setup/4"); sessionStorage.setItem("gender", selectedOption == "I'm a Man" ? true : false) }}
      >
        Continue
      </button>
    </>
  );
}

export default SetAccount3;

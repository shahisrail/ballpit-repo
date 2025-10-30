"use client";
import { useEffect, useState } from "react";
import OptionButton from "../../../components/OptionButton";
import { useRouter } from "next/navigation";

function SetAccount7() {
  const router = useRouter();
  const [selectedOption, setSelectedOption] = useState("");

  const options = [
    "Love ❤️",
    "Fun 🎉",
    "Mentor 🤝",
    "Friend 🫂",
  ];

  useEffect(() => {
    const opt = sessionStorage.getItem("hope");
    if(opt) {
      switch (opt) {
        case "0":
          setSelectedOption("A relationship"); break;
        case "1":
          setSelectedOption("Something Casual"); break;
        case "2":
          setSelectedOption("I'm not sure yet"); break;
        case "3":
          setSelectedOption("Prefer not to say"); break;
      }
    }
  }, [])

  const hope = (selectedOption) => {
    switch (selectedOption) {
      case "A relationship":
        return 0;
      case "Something Casual":
        return 1;
      case "I'm not sure yet":
        return 2;
      case "Prefer not to say":
        return 3;
    }
  }

  return (
    <>
      <h1>What are you hoping to find?</h1>
      <p className="text-gray-600">
        Select what kind of relationships below best suits what you're looking
        for.
      </p>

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
              ${
                selectedOption
                  ? "bg-Primary-500 hover:opacity-90"
                  : "bg-Primary-500 opacity-70 cursor-not-allowed"
              }`}
        onClick={() => {router.push("/setup/8"); sessionStorage.setItem("hope", hope(selectedOption))}}
        disabled={!selectedOption}
      >
        Continue
      </button>
    </>
  );
}

export default SetAccount7;

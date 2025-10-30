"use client";
import { useEffect, useState } from "react";
import OptionButton from "../../../components/OptionButton";
import { useRouter } from "next/navigation";

function SetAccount6() {
  const router = useRouter();
  const [selectedOption, setSelectedOption] = useState("");

  const options = [
    "I'm interested in Men",
    "I'm interested in Women",
    "I'm interested in Both Men & Women",
  ];

  useEffect(() => {
    const opt = sessionStorage.getItem("interested");
    if (opt) {
      switch (opt) {
        case "0":
          setSelectedOption("I'm interested in Men"); break;
        case "1":
          setSelectedOption("I'm interested in Women"); break;
        case "2":
          setSelectedOption("I'm interested in Both Men & Women"); break;
      }
    }
  }, [])

  const interest = (option) => {
    switch (option) {
      case "I'm interested in Men":
        return 0;
      case "I'm interested in Women":
        return 1;
      case "I'm interested in Both Men & Women":
        return 2;
    }
  }

  return (
    <>
      <h1>Who are you interested in?</h1>
      <p className="text-gray-600">Select your preffered gender of interest.</p>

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
            ? "bg-Primary-500 hover:opacity-90"
            : "bg-Primary-500 opacity-70 cursor-not-allowed"
          }`}
        disabled={!selectedOption}
        onClick={() => { router.push("/setup/7"); sessionStorage.setItem("interested", interest(selectedOption)) }}
      >
        Continue
      </button>
    </>
  );
}

export default SetAccount6;

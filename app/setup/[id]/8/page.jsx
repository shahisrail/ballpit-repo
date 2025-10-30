"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CustomInput from "@/app/components/SearchBar";

function SetAccount8() {
  const [selectedInterests, setSelectedInterests] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState(""); // State for search query

  const [filteredInterests, setFilteredInterests] = useState(); // State for filtered interests
  const [interests, setInterests] = useState();

  useEffect(() => {
    const interest = sessionStorage.getItem("interests");
    if(interest) {
      setSelectedInterests(new Set(JSON.parse(interest)))
    }
    const fetchData = async () => {
      try {
        const response = await fetch("/api/interests", {
          method: "GET",
          headers: {
            'Content-Type': "application/json",
          }
        });
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
  
        let interest = await response.json();
        setInterests(interest) // Parse the JSON response
        setFilteredInterests(interest)
      } catch (error) {
        console.error('Error fetching interests:', error); // Handle errors
      }
    }
    fetchData();
  },[])

  const router = useRouter();

  const toggleInterest = (interest) => {
    const newSelected = new Set(selectedInterests);
    if (newSelected.has(interest)) {
      newSelected.delete(interest);
    } else if (newSelected.size < 5) {
      newSelected.add(interest);
    }
    setSelectedInterests(newSelected);
  };

  const handleSearch = () => {
    let interesting = [];
    interests && interests.filter((interest) => {
      if(interest.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        interesting.push(interest)
      }
    });
    setFilteredInterests(interesting);
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch(); // Trigger search on Enter key press
    }
  };

  return (
    <>
      <h1>What are your interests?</h1>
      <p className="text-gray-600">
        Select 5 of your interests from the lists below. This will ensure you
        receive the best matches that align with what you love!
      </p>
      <p className="text-[rgb(91,73,239)] mb-2">
        {selectedInterests.size} of 5 selected
      </p>

      <CustomInput
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)} // Update search query state
        placeholder="Search interests"
        onSearch={handleSearch} // Trigger search
      />

      {/* Interests List */}
      <div className="space-y-4 flex flex-col flex-grow h-[1vh]">
        <div className="flex-1 px-4 overflow-y-auto">
          <div className="flex flex-wrap gap-2 pb-2">
            {filteredInterests && filteredInterests.map((interest) => (
              <button
                key={interest.id}
                onClick={() => toggleInterest(interest.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full border mr-3
                               ${selectedInterests.has(interest.id)
                    ? "bg-[#efedfd] text-Primary-500 border-Primary-500"
                    : "bg-white text-gray-800 border-gray-200"
                  } transition-colors duration-200`}
              >
                <span>{interest.emoji}</span>
                <span>{interest.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Continue Button */}
      <button
        className={`w-full py-3 px-4 rounded-full text-white font-medium flex items-end justify-center
           ${selectedInterests.size > 0
            ? "bg-Primary-500 hover:bg-Primary-500 hover:opacity-90"
            : "bg-Primary-500 opacity-70 cursor-not-allowed"
          }`}
        disabled={selectedInterests.size === 0}
        onClick={() => {router.push("/setup/9"); sessionStorage.setItem("interests", JSON.stringify(Array.from(selectedInterests)))}}
      >
        Continue
      </button>
    </>
  );
}

export default SetAccount8;

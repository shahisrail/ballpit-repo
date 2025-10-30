"use client";
import * as React from "react";
import Header from "@/app/components/Header";
import { useAuth } from "@/app/contexts/AuthProvider";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import CustomInput from "@/app/components/SearchBar";
import { useSession } from "next-auth/react";

export default function InterestsPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [selectedInterests, setSelectedInterests] = useState(new Set());
  const [searchQuery, setSearchQuery] = useState(""); // State for search query
  const [filteredInterests, setFilteredInterests] = useState(); // State for filtered interests
  const [interests, setInterests] = useState();
  const { user, updateUser } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/interests", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }

        let interest = await response.json();
        setInterests(interest); // Parse the JSON response
        setFilteredInterests(interest);
      } catch (error) {
        console.error("Error fetching interests:", error); // Handle errors
      }
    };
    fetchData();
  }, []);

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
    interests &&
      interests.filter((interest) => {
        if (interest.name.toLowerCase().includes(searchQuery.toLowerCase())) {
          interesting.push(interest);
        }
      });
    setFilteredInterests(interesting);
  };

  const save = async () => {
    try {
      const response = await fetch(`/api/users?id=${session.user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          interests: Array.from(selectedInterests), // Save only the IDs
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to save interests");
      }

      const updatedUser = await response.json();
      let interesting = [];
      filteredInterests.forEach((interest) => {
        if (updatedUser.interests.includes(interest.id)) {
          interesting.push({ name: interest.name, emoji: interest.emoji });
        }
      });

      if (updateUser) {
        updateUser({
          interests: interesting, // Expect updated `interests` from the API
        });
      }

      router.push("/profile/setting");
    } catch (error) {
      console.error("Error while saving interests:", error);
    }
  };

  return (
    <div className="flex overflow-hidden relative flex-col mx-auto h-full w-full bg-white max-w-lg">
      <Header text="Edit Interests" routing="/profile/setting"/>
      {/* <main className="flex z-0 flex-col justify-center px-6 py-4 w-full h-[75%] items-center"> */}
      <main className="flex flex-grow z-0 flex-col justify-center px-6 py-4 w-full items-center">
        <div className="flex flex-col w-full h-full">
          <div className="flex flex-col w-full h-full">
            <div className="flex flex-col w-full">
              <h1 className="text-2xl font-semibold tracking-tighter leading-none text-black">
                Edit your interests
              </h1>
              <p className="my-2 text-xl tracking-tight leading-7 text-gray-600">
                Select 5 of your interests from the list below. This will ensure
                you receive the best matches that align with what you love!
              </p>
            </div>
            <p className="text-[rgb(91,73,239)] mb-4">
              {selectedInterests.size} of 5 selected
            </p>

            <div className="mb-4 w-full pr-[4vh]">
              <CustomInput
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)} // Update search query state
                placeholder="Search interests"
                onSearch={handleSearch} // Trigger search
              />
            </div>
            {/* Interests List */}
            <div className="space-y-4 flex flex-col flex-grow h-[35vh]">
              <div className="flex-1 overflow-y-auto">
                <div className="flex flex-wrap gap-2 pb-6">
                  {filteredInterests &&
                    filteredInterests.map((interest) => (
                      <button
                        key={interest.id}
                        onClick={() => toggleInterest(interest.id)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full border mr-3
                               ${
                                 selectedInterests.has(interest.id)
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
          </div>
        </div>
      </main>
      {/* <div className="absolute bottom-0 left-0 flex z-0 gap-4 items-start px-6 py-4 my-3.5 w-full text-base font-medium tracking-normal leading-none border-t border-zinc-200"> */}
      <div className="flex z-0 gap-4 items-start px-6 py-4 my-3.5 w-full text-base font-medium tracking-normal leading-none border-t border-zinc-200">
        <button
          className="flex-1 shrink gap-2.5 self-stretch px-6 text-black whitespace-nowrap rounded-full bg-zinc-100 min-h-15"
          tabIndex={0}
          onClick={() => router.push("/profile/setting")}
        >
          Cancel
        </button>
        <button
          className="flex-1 shrink gap-2.5 self-stretch px-6 text-white bg-indigo-600 rounded-full min-h-[60px]"
          tabIndex={0}
          onClick={() => save()}
        >
          Save Changes
        </button>
      </div>
      <div className="flex overflow-hidden absolute top-0 right-0 z-0 gap-5 px-7 h-15 w-full" />
    </div>
  );
}

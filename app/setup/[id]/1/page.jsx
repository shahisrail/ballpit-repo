"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function SetAccount() {
  const [firstname, setFirstName] = useState("");
  const router = useRouter();
  useEffect(() => {
    const name = sessionStorage.getItem("name");
    if (name) {
      setFirstName(name)
    }
  }, [])
  return (
    <>
      <h1>What's your Name?</h1>
      <p className="text-gray-600">
        This is how it will appear on Ballpitt and you will not be able to
        change it.
      </p>

      <div className="space-y-4 flex flex-col flex-grow">
        <div className="flex flex-col space-y-2">
          <input
            type="text"
            placeholder="Enter your first name"
            value={firstname}
            onChange={(e) => setFirstName(e.target.value)}
            className="pl-6 pr-6 w-full p-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-Primary-500"
          />
        </div>
      </div>

      <button
        className={`w-full py-3 px-4 rounded-full text-white font-medium flex items-end justify-center
              ${firstname.length > 0
            ? "bg-Primary-500 hover:bg-Primary-500 hover:opacity-90"
            : "bg-Primary-500 opacity-70 cursor-not-allowed"
          }`}
        disabled={!firstname.length > 0}
        // onClick={Next}
        onClick={() => { router.push("/setup/2"); sessionStorage.setItem("name", firstname) }}
      >
        Continue
      </button>
    </>
  );
}

export default SetAccount;

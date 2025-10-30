"use client";
import { useState, useEffect } from "react";
import { z } from "zod";
import { useRouter } from "next/navigation";
import StyleSolidTypeRounded from "@/app/components/StyleSolidTypeRounded";
import YearPicker from "@/app/components/DatePicker/YearPicker";
import MonthPicker from "@/app/components/DatePicker/MonthPicker";
import DayPicker from "@/app/components/DatePicker/DayPicker";
import Modal from "@/app/components/Modal";

// Date validation helpers
const dateValidation = {
  isLeapYear: (year) =>
    year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0),

  doesDateExist: (day, month, year) => {
    if (!day || !month || !year) return false;

    if (month === 2) {
      const maxDays = dateValidation.isLeapYear(year) ? 29 : 28;
      return day <= maxDays;
    }

    return [4, 6, 9, 11].includes(month) ? day <= 30 : day <= 31;
  },
};

function SetAccount2() {
  const router = useRouter();
  const [showModal, setShowModal] = useState(false);
  const [birthday, setBirthday] = useState({ day: "", month: "", year: "" });
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState({
    day: false,
    month: false,
    year: false,
  });

  useEffect(() => {
    sessionStorage.setItem("main", 0);
    const birth = sessionStorage.getItem("birthday");
    if (birth) {
      setBirthday(JSON.parse(birth))
    }
  }, [])

  const isFormValid =
    !error &&
    birthday.day &&
    birthday.month &&
    birthday.year &&
    !Object.values(errorField).some(Boolean);

  const getAge = () => new Date().getFullYear() - parseInt(birthday.year, 10);

  return (
    <div>
      <h1>When is your birthday?</h1>
      <p className="text-gray-600">
        Please enter your birthday to help us personalize your experience!
      </p>

      <div className="grid grid-cols-3 gap-4 flex flex-col flex-grow">
        <DayPicker
          selectedDay={birthday.day}
          onChange={(day) => setBirthday({ ...birthday, day })}
          selectedMonth={birthday.month}
          selectedYear={birthday.year}
        />
        <MonthPicker
          selectedMonth={birthday.month}
          onChange={(month) => setBirthday({ ...birthday, month })}
        />
        <YearPicker
          selectedYear={birthday.year}
          onChange={(year) => setBirthday({ ...birthday, year })}
        />

        {error && (
          <div className="flex items-center gap-2 pl-2 mt-[90px] absolute">
            <StyleSolidTypeRounded className="w-5 h-5" color="#EF4949" />
            <div className="text-red-500">{error}</div>
          </div>
        )}
      </div>

      <button
        className={`absolute bottom-[1.5rem] w-[87%] py-3 px-4 rounded-full text-white font-medium 
          ${isFormValid
            ? "bg-Primary-500 hover:opacity-90"
            : "bg-Primary-500 opacity-70 cursor-not-allowed"
          }`}
        disabled={!isFormValid}
        onClick={() => setShowModal(true)}
      >
        Continue
      </button>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        overlayClassName="animate-slideUp"
        noCloseButton={true}
        className="rounded-t-[32px]"
      >
        <div className="flex flex-col px-6 pt-8 max-w-[600px]">
          <div className="flex flex-col mt-6 w-full">
            <h1 className="text-[32px]">Are you {getAge()} years of age?</h1>
            <p className="text-gray-600">
              Confirm your age is correct as it helps keep the people in our
              community authentic.
            </p>
          </div>
          <button
            className="mt-3 w-full py-4 px-4 rounded-full bg-Primary-500 text-white font-medium hover:opacity-90"
            onClick={() => { router.push("/setup/3"); sessionStorage.setItem("birthday", JSON.stringify(birthday)) }}
          >
            Confirm & Continue
          </button>
          <button
            className="mt-3 w-full py-4 px-4 rounded-full bg-[#e2e2e2] text-gray-800 font-medium hover:opacity-90"
            onClick={() => setShowModal(false)}
          >
            Back to Edit
          </button>
        </div>
      </Modal>
    </div>
  );
}

export default SetAccount2;

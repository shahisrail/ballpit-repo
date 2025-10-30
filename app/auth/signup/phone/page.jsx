"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { countries } from "./components/countries";
import { getPlaceholder } from "./components/phoneplaceholder";
import { validatePhoneNumber } from "./components/validatephonenumber";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { auth } from "@/app/config/firebase";
import { useAuth } from "@/app/contexts/AuthProvider";
import Button from "@/app/components/Button";

function SetAccount() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(
    countries.find((c) => c.code === "US") // Default to US
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isPhoneValid, setIsPhoneValid] = useState(false); // Track phone validity
  const [loading, setLoading] = useState(false);

  const { setOtpConfirm } = useAuth();


const setupRecaptcha = () => {
  if (!window.recaptchaVerifier) {
    window.recaptchaVerifier = new RecaptchaVerifier(
      "recaptcha-container", // ID of an invisible div in your component
      {
        size: "invisible",
        callback: (response) => {
          console.log("reCAPTCHA solved!", response);
        },
      },
      auth
    );
  }
};


  const signInWithPhone = async () => {
    try {
      setLoading(true);
      const result = await signInWithPhoneNumber(
        auth,
        `+${selectedCountry.phone} ${phoneNumber}`,
        window.recaptchaVerifier
      );
      setLoading(false);
      setOtpConfirm(result);
      sessionStorage.setItem("verificationId", result.verificationId);
      router.push("/auth/signup/phone/verify");
    } catch (e) {
      console.log(e);
      setLoading(false);
    }
  };

  // Format phone number as user types
  const formatPhoneNumber = (value, countryCode) => {
    const digits = value.replace(/\D/g, ""); // Remove non-numeric characters
    switch (countryCode) {
      case "US": // Format for US (XXX) XXX-XXXX
      case "CA":
        const usFormatted = digits
          .replace(/^(\d{3})(\d{3})(\d{4}).*/, "($1) $2-$3") // Format into (XXX) XXX-XXXX
          .slice(0, 14); // Limit to 14 characters
        return usFormatted;
      case "GB": // Format for GB XXXXX XXXXXX
        const gbFormatted = digits
          .replace(/^(\d{5})(\d{6}).*/, "$1 $2") // Format into XXXXX XXXXXX
          .slice(0, 12); // Limit to 12 characters
        return gbFormatted;
      case "FR": // Format for France 00 00 00 00 00
        const frFormatted = digits
          .replace(/^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2}).*/, "$1 $2 $3 $4 $5") // Format into 00 00 00 00 00
          .slice(0, 14); // Limit to 14 characters
        return frFormatted;
      default: // Default phone formatting
        return digits.slice(0, 15); // Limit to 15 characters
    }
  };

  // Handle phone number change
  const handlePhoneNumberChange = (e) => {
    try {
      const input = e.target;
      const { value, selectionStart } = input;

      // Store cursor position relative to digits
      const digitsBeforeCursor = value
        .slice(0, selectionStart)
        .replace(/\D/g, "").length;

      // Format phone number
      const formattedPhoneNumber = formatPhoneNumber(
        value,
        selectedCountry.code
      );

      // Find new cursor position
      let newPosition = 0;
      let digitCount = 0;
      for (let i = 0; i < formattedPhoneNumber.length; i++) {
        if (/\d/.test(formattedPhoneNumber[i])) {
          if (digitCount === digitsBeforeCursor) break;
          digitCount++;
        }
        newPosition = i;
      }

      // Update states
      setPhoneNumber(formattedPhoneNumber);
      setIsPhoneValid(
        validatePhoneNumber(formattedPhoneNumber, selectedCountry)
      );

      // Restore cursor
      requestAnimationFrame(() => {
        input.setSelectionRange(newPosition + 1, newPosition + 1);
      });
    } catch (error) {
      setIsPhoneValid(false);
    }
  };

  // Handle country selection
  const handleCountrySelect = (country) => {
    setSelectedCountry(country);
    setPhoneNumber(""); // Reset phone number on country change
    setIsPhoneValid(false); // Reset validity until a new valid phone number is entered
    setIsOpen(false);
  };

  const filteredCountries = countries.filter(
    (country) =>
      country.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      country.phone.includes(searchQuery)
  );

  useEffect(() => {
    window.recaptchaVerifier = new RecaptchaVerifier(
      auth,
      "recaptcha-container",
      {
        size: "invisible",
        callback: (response) => {
          // reCAPTCHA solved, allow signInWithPhoneNumber.
          console.log(response);
          // onSignInSubmit();
        },
      }
    );
  }, []);

  return (
    <>
      <h1>What's your phone number?</h1>
      <p className="text-gray-600">
        To proceed with signing in your Ballpitt account, please enter your
        phone number below.
      </p>

      <div id="recaptcha-container"></div>

      <div className="flex flex-col flex-grow space-y-2">
        <div className="relative flex gap-3 mb-4">
          {/* Country Selector */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center gap-2 px-3 py-2.5 border min-w-[100px] relative rounded-full bg-white border-[#dfdfe2] box-border h-16 flex-row i justify-start px-5 py-2 text-left text-lg text-[#020203]"
          >
            <img
              src={`https://flagcdn.com/w40/${selectedCountry.code.toLowerCase()}.png`}
              alt={selectedCountry.label}
              className="w-6 h-auto"
            />
            <span className="text-gray-900 mt-1">+{selectedCountry.phone}</span>
          </button>

          {/* Phone Number Input */}
          <input
            type="tel"
            value={phoneNumber}
            onChange={handlePhoneNumberChange}
            placeholder={getPlaceholder(selectedCountry.code)}
            className="flex-1 px-4 py-2.5 border rounded-xl focus:outline-none focus:border-purple-600 text-[18px]"
          />

          {/* Country Selector Modal */}
          {isOpen && (
            <div className="absolute w-[70%] top-full left-0 right-0 mt-2 bg-white rounded-xl border shadow-lg max-h-[400px] z-10">
              <div className="p-3 rounded-t-[10px] sticky top-0 bg-white">
                <input
                  type="text"
                  placeholder="Search countries"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-purple-600"
                />
              </div>
              <div className="overflow-y-auto max-h-[300px]">
                {filteredCountries.map((country) => (
                  <button
                    key={country.code}
                    onClick={() => {
                      setSearchQuery("");
                      handleCountrySelect(country);
                    }}
                    className="flex items-center gap-3 w-full p-3 hover:bg-gray-50"
                  >
                    <img
                      src={`https://flagcdn.com/w20/${country.code.toLowerCase()}.png`}
                      alt={country.label}
                      className="w-5 h-auto"
                    />
                    <span className="flex-1 text-left">{country.label}</span>
                    <span className="text-gray-500">+{country.phone}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Continue Button */}
      <Button
        disabled={!isPhoneValid} // Disable button if phone is invalid\
        isLoading={loading}
        onClick={() => signInWithPhone()}
      >
        Continue
      </Button>
    </>
  );
}

export default SetAccount;

import React from "react";

const OtpInput = ({
  value,
  onChange,
  size = 6,
  validationPattern = /[0-9]{1}/,
  hasError = false,
}) => {
  const handleInputChange = (e, index) => {
    const elem = e.target;
    const val = elem.value;

    // Check if the value matches the pattern
    if (!validationPattern.test(val) && val !== "") return;

    // Update the state value by replacing the character at the index
    const valueArr = value.split("");
    valueArr[index] = val;
    const newVal = valueArr.join("").slice(0, size);
    onChange(newVal);

    // Automatically focus the next input box if valid input
    if (val) {
      const next = elem.nextElementSibling;
      if (next) next.focus();
    }
  };

  const handleKeyUp = (e) => {
    const current = e.currentTarget;

    if (e.key === "ArrowLeft" || e.key === "Backspace") {
      const prev = current.previousElementSibling;
      if (prev) prev.focus();
    }

    if (e.key === "ArrowRight") {
      const next = current.nextElementSibling;
      if (next) next.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData("text").slice(0, size);
    onChange(pasteData);
  };

  return (
    <div className="flex justify-between gap-2">
      {Array(size)
        .fill("")
        .map((_, index) => (
          <input
            key={index}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={1}
            className={`w-[14%] h-16  text-center border rounded-[20px] focus:outline-none focus:border-Primary-500 focus:border-2 text-black font-medium text-lg text-[24px] ${
              hasError ? "border-red-500" : "border-gray-400"
            }`}
            value={value[index] || ""}
            onChange={(e) => handleInputChange(e, index)}
            onKeyUp={handleKeyUp}
            onPaste={handlePaste}
          />
        ))}
    </div>
  );
};

export default OtpInput;

/** @type {import('tailwindcss').Config} */
import colors from "tailwindcss/colors";

const config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        Default: {
          Dark: "rgba(2, 2, 3, 1)",
          White: "rgba(255, 255, 255, 1)",
        },

        Primary: {
          200: "rgba(73, 58, 191, 0.6)",
          400: "rgba(73, 58, 191, 1)",
          500: "rgba(91, 73, 239, 1)",
          800: "rgba(239, 237, 253, 1)",
        },
        Secondary: {
          500: "rgba(255, 222, 190, 1)",
        },
        Grey: {
          500: "rgba(96, 96, 108, 1)",
          600: "rgba(169, 169, 178, 1)",
          700: "rgba(223, 223, 226, 1)",
          800: "rgba(244, 244, 245, 1)",
        },
        Warning: {
          400: "rgba(191, 120, 58, 1)",
          500: "rgba(239, 150, 73, 1)",
          800: "rgba(253, 245, 237, 1)",
        },
        Error: {
          400: "rgba(191, 58, 58, 1)",
          500: "rgba(239, 73, 73, 1)",
          800: "rgba(253, 237, 237, 1)",
        },
        Success: {
          400: "rgba(13, 150, 104, 1)",
          500: "rgba(16, 188, 131, 1)",
          800: "rgba(231, 248, 243, 1)",
        },
        Others: {
          Pink: "rgba(239, 73, 148, 1)",
        },
        "slide-up": {
          "0%": { transform: "translateY(100%)" },
          "100%": { transform: "translateY(0)" },
        },
      },
      screens: {
        xs: "320px",
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
      },
      fontSize: {
        xs: ["0.75rem", { lineHeight: "1rem" }],
        sm: ["0.875rem", { lineHeight: "1.25rem" }],
        base: ["1rem", { lineHeight: "1.5rem" }],
        lg: ["1.125rem", { lineHeight: "1.75rem" }],
        xl: ["1.25rem", { lineHeight: "1.75rem" }],
        "2xl": ["1.5rem", { lineHeight: "2rem" }],
      },
      boxShadow: {
        custom: "0px 0px 10px 8px rgba(0, 0, 0, 0.2), 1px 0px 1px 0 rgba(0, 0, 0, 0.19)", // Custom box-shadow
      },
    },
    fontFamily: {
      bricolage: "Bricolage",
      "mona-sans": "Mona-Sans",
    },
    letterSpacing: {
      narrower: "-0.04em",
      narrow: "-0.02em",
      narrow: "-0.015em",
      narrow: "-0.01em",
      narrow: "-0.005em",
    },
    boxShadow: {
      DEFAULT:
        " 0px 0px 0px rgba(91, 73, 239, 0.8), 0px 0px 0px rgba(255, 255, 255, 1)",
    },
    keyframes: {
      flow: {
        "0%": {
          transform: "translateX(100%)", // Start off-screen to the right
        },
        "30%": {
          transform: "translateX(0)", // Fully visible in the center
        },
        "70%": {
          transform: "translateX(0)", // Pause in the center for 2 seconds
        },
        "100%": {
          transform: "translateX(-100%)", // Move off-screen to the left
        },
      },
      fadeInRight: {
        "0%": { opacity: 0, transform: "translateX(50%)" },
        "100%": { opacity: 1, transform: "translateX(0)" },
      },
      fadeIn: {
        "0%": { opacity: "0" },
        "100%": { opacity: "1" },
      },
      fadeOut: {
        "0%": { opacity: "1" },
        "100%": { opacity: "0" },
      },
      slideRight: {
        "0%": { transform: "translateX(-100%)" },
        "100%": { transform: "translateX(0)" },
      },
      slideInRight: {
        '0%': { transform: 'translateX(100%)', opacity: '0' },
        '100%': { transform: 'translateX(0)', opacity: '1' },
      },
      slideUp: {
        from: { opacity: 0, transform: "translateY(100%)" },
        to: { opacity: 1, transform: "translateY(0)" },
      },
      zoomOut: {
        "0%": { transform: "scale(1)", opacity: "1" },
        "100%": { transform: "scale(0.5)", opacity: "0" },
      },
      spin: {
        "0%": {
          rotate: "1deg",
        },
        "100%": {
          rotate: "360deg",
        },
      },
    },
    animation: {
      "flow-1": "flow 5s ease-in-out 2.5s infinite", // First div (5s total duration)
      "flow-2": "flow 5s ease-in-out 5s infinite", // Second div with a 2.5s delay
      "fade-in-right": "fadeInRight 1s ease-in-out",
      slideUp: "slideUp 0.5s ease-out",
      zoomOut: "zoomOut 1.3s ease-in-out forwards",
      spin: "spin 0.5s linear infinite",
      "fade-in": "fadeIn 0.3s ease-out",
      "slide-right": "slideRight 0.7s ease-out",
      "slide-up": "slideUp 0.5s ease-out",
      slideInRight: 'slideInRight 0.5s ease-out',
      "fade-out": 'fadeOut 0.3s ease-out',
    },
  },
};

export default config;

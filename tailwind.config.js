/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: ["class", '[data-theme="dark"]'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', '"Noto Sans SC"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        mist: {
          50: "#f4fafb",
          100: "#e8f6f8",
          200: "#c9e8ee",
          300: "#9dd4e0",
          400: "#6bb8cc",
          500: "#4a9db5",
          600: "#3a819c",
          700: "#326a80",
          800: "#2d5869",
          900: "#294958",
        },
        cream: "#fafcfd",
        ink: "#0f2430",
      },
      borderRadius: {
        card: "16px",
        pill: "999px",
      },
      boxShadow: {
        soft: "0 8px 32px rgba(15, 36, 48, 0.06)",
        "soft-dark": "0 12px 40px rgba(0, 0, 0, 0.35)",
      },
    },
  },
  plugins: [],
};

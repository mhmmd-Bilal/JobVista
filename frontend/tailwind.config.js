/** @type {import('tailwindcss').Config} */
export default {
  // tw- prefix + no preflight: Bootstrap, MDB and PrimeReact are still loaded, and their class names collide with Tailwind's
  prefix: "tw-",
  corePlugins: { preflight: false },
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Public Sans"', "system-ui", "sans-serif"],
        serif: ["Newsreader", "Georgia", "serif"],
      },
      colors: {
        paper: { DEFAULT: "#ffffff", card: "#ffffff", deep: "#f5f5f2" },
        ink: { DEFAULT: "#0e0f0c", soft: "#55584f", faint: "#8b8e86" },
        rule: { DEFAULT: "#e6e6e0", strong: "#0e0f0c" },
        forest: { DEFAULT: "#0d5c46", dark: "#094535", light: "#e3f1ec" },
        brass: { DEFAULT: "#e0562f", light: "#fde9e2" },
        lime: { DEFAULT: "#d7f36b", soft: "#f1fbd0" },
      },
      // Tighter corners than Tailwind's defaults: containers top out at 10px so nothing reads as a soft "app bubble".
      borderRadius: { DEFAULT: "3px", md: "4px", lg: "6px", xl: "8px", "2xl": "10px" },
      letterSpacing: { label: "0.14em" },
    },
  },
  plugins: [],
};

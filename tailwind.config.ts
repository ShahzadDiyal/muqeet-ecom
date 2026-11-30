import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/pages/**/*.{js,ts,jsx,tsx,mdx}","./src/components/**/*.{js,ts,jsx,tsx,mdx}","./src/app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { gold: '#b9975b', golddark: '#9a7d45', beige: '#f7f3ec', stone2:'#faf9f7', brand: '#7C3AED', branddark: '#5B21B6', brandlight: '#EDE9FE', lavender: '#C4B5FD' }, fontFamily: { sans: ['var(--font-poppins)','Poppins','ui-sans-serif','system-ui','sans-serif'], serif: ['var(--font-poppins)','Poppins','ui-sans-serif','system-ui','sans-serif'] } } },
  plugins: [],
};
export default config;

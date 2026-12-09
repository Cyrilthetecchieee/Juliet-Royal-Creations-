import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#F8F7F2",
        linen: "#F3EFE7",
        espresso: "#1C1816",
        taupe: "#6E635C",
        terracotta: "#8C4A3B",
        watermark: "#9E948B",
        hairline: "#E6DFD5",
      },
      fontFamily: {
        cinzel: ["var(--font-cinzel)", "serif"],
        cormorant: ["var(--font-cormorant)", "serif"],
        sans: ["var(--font-dm-sans)", "sans-serif"],
      },
      boxShadow: {
        gallery: "0 20px 50px rgba(28, 24, 22, 0.08)",
        "gallery-hover": "0 28px 60px rgba(28, 24, 22, 0.12)",
      },
    },
  },
  plugins: [],
};

export default config;

import type { Config } from "tailwindcss";
export default { content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: { colors: { marine: "#0F294A", or: "#C9A227", perle: "#F4F6F9", alerte: "#D32F2F" },
    boxShadow: { doux: "0 4px 24px rgba(15,41,74,.08)" } } } } satisfies Config;

import { heroui } from "@heroui/react";

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
        "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}"
    ],
    theme: {
        extend: {
            colors: {
                glass: {
                    DEFAULT: "rgba(255, 255, 255, 0.04)",
                    100: "rgba(255, 255, 255, 0.1)",
                    200: "rgba(255, 255, 255, 0.2)",
                },
                neon: {
                    blue: "#00f3ff",
                    violet: "#8b5cf6",
                    teal: "#14b8a6",
                    magenta: "#ec4899"
                }
            },
            fontFamily: {
                sans: ["Outfit", "Inter", "sans-serif"],
                mono: ["JetBrains Mono", "SF Mono", "monospace"],
            }
        },
    },
    darkMode: "class",
    plugins: [
        heroui(),
        function ({ addUtilities }) {
            addUtilities({
                '.text-shadow-glow': {
                    'text-shadow': '0 0 10px currentColor',
                },
                '.text-shadow-none': {
                    'text-shadow': 'none',
                }
            })
        }
    ],
}

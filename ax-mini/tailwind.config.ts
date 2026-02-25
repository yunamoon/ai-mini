import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/ui/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/shared/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      screens: {
        sm: "375px",
        md: "820px",
        lg: "1320px",
        xl: "1920px",
        custom: "450px"
      },
      height: {
        header: "84px",
        banners: "766px"
      },
      width: {
        max_width: "1280px"
      },
      margin: {
        "header-top": "84px"
      },
      boxShadow: {
        "custom-black": "0 4px 20px rgba(0, 0, 0, 0.06)"
      },
      colors: {
        primary: {
          50: "#ece7f5",
          100: "#CFC5E7",
          200: "#af9fd7",
          300: "#9078c8",
          400: "#785bbc",
          500: "#6040b0",
          600: "#573baa",
          700: "#4a33a1",
          800: "#3f2d98",
          900: "#2c2289"
        },
        main: "#111111",
        sub: {
          1: "#505050",
          2: "#767676",
          3: "#909090"
        },
        line: {
          1: "#f1f1f5",
          2: "#e5e5ec",
          3: "#111111"
        },
        bg: {
          1: "#f7f7fb",
          2: "#f1f1f5",
          3: "#111111"
        },
        disabled: "#999999",
        error: "#dc0000",
        safe: "#04b014",
        warning: "#ffaa00"
      },
      fontSize: {
        "display-1": ["96px", { lineHeight: "120px", letterSpacing: "-0.025em" }],
        "display-2": ["88px", { lineHeight: "114px", letterSpacing: "-0.025em" }],
        "display-3": ["80px", { lineHeight: "100px", letterSpacing: "-0.025em" }],
        "display-4": ["72px", { lineHeight: "90px", letterSpacing: "-0.025em" }],
        "display-5": ["64px", { lineHeight: "80px", letterSpacing: "-0.025em" }],
        "display-6": ["56px", { lineHeight: "72px", letterSpacing: "-0.025em" }],
        "display-7": ["36px", { lineHeight: "42px", letterSpacing: "-0.025em" }],
        "headline-1": ["48px", { lineHeight: "62px", letterSpacing: "-0.025em" }],
        "headline-2": ["40px", { lineHeight: "52px", letterSpacing: "-0.025em" }],
        "headline-3": ["32px", { lineHeight: "42px", letterSpacing: "-0.025em" }],
        "headline-4": ["28px", { lineHeight: "38px", letterSpacing: "-0.025em" }],
        "headline-5": ["24px", { lineHeight: "34px", letterSpacing: "-0.025em" }],
        "headline-6": ["20px", { lineHeight: "28px", letterSpacing: "-0.025em" }],
        "title-1": ["32px", { lineHeight: "42px", letterSpacing: "-0.025em" }],
        "title-2": ["28px", { lineHeight: "38px", letterSpacing: "-0.025em" }],
        "title-3": ["24px", { lineHeight: "34px", letterSpacing: "-0.025em" }],
        "title-4": ["20px", { lineHeight: "28px", letterSpacing: "-0.025em" }],
        "title-5": ["18px", { lineHeight: "26px", letterSpacing: "-0.025em" }],
        "body-1": ["16px", { lineHeight: "24px", letterSpacing: "-0.025em" }],
        "body-2": ["15px", { lineHeight: "22px", letterSpacing: "-0.025em" }],
        "body-3": ["14px", { lineHeight: "20px", letterSpacing: "-0.025em" }],
        "body-4": ["13px", { lineHeight: "18px", letterSpacing: "-0.025em" }],
        "caption-1": ["13px", { lineHeight: "18px", letterSpacing: "-0.025em" }],
        "caption-2": ["12px", { lineHeight: "18px", letterSpacing: "-0.025em" }],
        "caption-3": ["11px", { lineHeight: "16px", letterSpacing: "-0.025em" }],
        "button-1": ["16px", { lineHeight: "24px", letterSpacing: "-0.025em" }],
        "button-2": ["14px", { lineHeight: "20px", letterSpacing: "-0.025em" }],
        "button-3": ["13px", { lineHeight: "18px", letterSpacing: "-0.025em" }],
        "button-4": ["12px", { lineHeight: "18px", letterSpacing: "-0.025em" }]
      },
      fontWeight: {
        bold: "700",
        semibold: "600",
        medium: "500",
        regular: "400",
        light: "300"
      }
    }
  },
  plugins: []
};

export default config;

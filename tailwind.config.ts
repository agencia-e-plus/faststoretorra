import daisyui from "daisyui";

export default {
  plugins: [daisyui],
  daisyui: { themes: [] },
  content: ["./src/**/*.tsx"],
  theme: {
    container: { center: true },
    fontFamily: {
      lato: ["Lato", "sans-serif"],
      sofia: ["Sofia Pro", "sans-serif"],
      inter: ["Inter", "sans-serif"],
    },
    colors: {
      white: "#FFFFFF",
      black: "#000000",

      "success-700": "#37BC8C",
      "success-600": "#1A9C6D",
      "success-500": "#41B932",

      "danger-700": "#E00000",
      "danger-600": "#A70B0B",

      "info-700": "#04CCF4",
      "info-600": "#029FD1",
      "info-500": "#0278AF",
      "info-400": "#01558D",
      "info-300": "#003E75",
      "info-200": "#1F1F46",
      "info-100": "#181945",

      "checkout-warning": "#FFBD00;",
      "warning-700": "#926E23",
      "warning-600": "#C2922F",
      "warning-500": "#F1B63B",
      "warning-400": "#F4C562",
      "warning-300": "#F7D389",

      "primary-700": "#FF5101",
      "primary-600": "#993101",
      "primary-500": "#CC4101",
      "primary-400": "#FF7434",
      "primary-300": "#FF9767",
      "primary-200": "#FFC5B0",
      "primary-100": "#FFE9CC",

      "secondary-700": "#37375B",
      "secondary-600": "#565677",
      "secondary-500": "#767692",
      "secondary-400": "#9595AE",
      "secondary-300": "#B5B5C9",
      "secondary-200": "#B5B5C9",

      "neutral-0": "#222222",
      "neutral-1": "#565554",
      "a11y-neutral-2": "#6B6B6B",
      "neutral-2": "#8E8D8D",
      "a11y-neutral-3": "#6B6B6B",
      "neutral-3": "#C4C4C4",
      "neutral-4": "#EBEBEB",
      "neutral-5": "#F8F8F8",

      "tertiary-700": "#B1D5D4",
      "tertiary-600": "#C1DDDD",
      "tertiary-500": "#D0E6E5",
      "tertiary-400": "#E0EEEE",
      "tertiary-300": "#FFE9CC",
      "tertiary-200": "#FFEBDF",

      default: "#FFFFFF",
      header: "#FFFFFF",
      badge: "#8C3D3D", // shopping cart tem isso tambem
      footer: "#003232",
      interactive: "#161616",
      "interactive-inverse": "#FFFFFF",
      hover: "rgba(0, 0, 0, 0.04)",
      "hover-inverse": "rgba(0, 0, 0, 0.04)",

      "coupon-bg": "#f9f9f9",

      "success-light": "#b7dbda",
      successs: "#37bc9b",
      "success-hover": "#31a789",
      "success-dark": "#2c9a7f",

      whatsapp: "#25d366",
      "whatsapp-hover": "#1da851",

      "danger-100": "#f7d1bf",
      "danger-200": "#ffcccc",
      "danger-500": "#ff3c3c",

      primary: "#ff5101",
      "primary-hover": "#e74900",

      "grey-50": "#f8f8f8",
      "grey-100": "#f1f1f1",
      "grey-101": "#F2F2F2",
      "grey-102": "#767676",
      "grey-103": "#BEBEBE",
      "grey-200": "#ebebeb",
      "grey-250": "#d7d7d7",
      "grey-300": "#b0b0b0",
      "grey-400": "#8f8f8f",
      "grey-500": "#707173",
      "grey-700": "#4c4c4c",
      "grey-800": "#333333",
      "grey-900": "#232224",

      "blue-600": "#181945",
    },
    extend: {
      gridTemplateColumns: {
        // Simple 16 column grid
        "16": "repeat(16, minmax(0, 1fr))",
      },
      keyframes: {
        "move-left": {
          "0%": { transform: "translateX(0)" },
          "100%": {
            transform: "translateX(calc(var(--scroll-size) - 0.75rem))",
          },
        },
      },
      animation: {
        "auto-slide": "move-left var(--scroll-time) linear infinite",
      },
    },
  },
};

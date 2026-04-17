import type { Config } from "tailwindcss";
import uiPreset from "@workspace/ui/tailwind.preset";

const config: Config = {
  presets: [uiPreset as Config],
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}",
  ],
  plugins: [],
};

export default config;

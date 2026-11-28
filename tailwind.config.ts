import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {

      param($match)
      " " * $match.Value.Length
    darkMode: "class",

      param($match)
      " " * $match.Value.Length
    content: [

      param($match)
      " " * $match.Value.Length
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",

      param($match)
      " " * $match.Value.Length
    "./components/**/*.{js,ts,jsx,tsx,mdx}",

      param($match)
      " " * $match.Value.Length
    "./app/**/*.{js,ts,jsx,tsx,mdx}",

      param($match)
      " " * $match.Value.Length
    ],

      param($match)
      " " * $match.Value.Length
    theme: {

      param($match)
      " " * $match.Value.Length
    extend: {

      param($match)
      " " * $match.Value.Length
    colors: {

      param($match)
      " " * $match.Value.Length
    background: 'hsl(var(--background))',

      param($match)
      " " * $match.Value.Length
    foreground: 'hsl(var(--foreground))',

      param($match)
      " " * $match.Value.Length
    card: {

      param($match)
      " " * $match.Value.Length
    DEFAULT: 'hsl(var(--card))',

      param($match)
      " " * $match.Value.Length
    foreground: 'hsl(var(--card-foreground))'

      param($match)
      " " * $match.Value.Length
    },

      param($match)
      " " * $match.Value.Length
    popover: {

      param($match)
      " " * $match.Value.Length
    DEFAULT: 'hsl(var(--popover))',

      param($match)
      " " * $match.Value.Length
    foreground: 'hsl(var(--popover-foreground))'

      param($match)
      " " * $match.Value.Length
    },

      param($match)
      " " * $match.Value.Length
    primary: {

      param($match)
      " " * $match.Value.Length
    DEFAULT: 'hsl(var(--primary))',

      param($match)
      " " * $match.Value.Length
    foreground: 'hsl(var(--primary-foreground))'

      param($match)
      " " * $match.Value.Length
    },

      param($match)
      " " * $match.Value.Length
    secondary: {

      param($match)
      " " * $match.Value.Length
    DEFAULT: 'hsl(var(--secondary))',

      param($match)
      " " * $match.Value.Length
    foreground: 'hsl(var(--secondary-foreground))'

      param($match)
      " " * $match.Value.Length
    },

      param($match)
      " " * $match.Value.Length
    muted: {

      param($match)
      " " * $match.Value.Length
    DEFAULT: 'hsl(var(--muted))',

      param($match)
      " " * $match.Value.Length
    foreground: 'hsl(var(--muted-foreground))'

      param($match)
      " " * $match.Value.Length
    },

      param($match)
      " " * $match.Value.Length
    accent: {

      param($match)
      " " * $match.Value.Length
    DEFAULT: 'hsl(var(--accent))',

      param($match)
      " " * $match.Value.Length
    foreground: 'hsl(var(--accent-foreground))'

      param($match)
      " " * $match.Value.Length
    },

      param($match)
      " " * $match.Value.Length
    destructive: {

      param($match)
      " " * $match.Value.Length
    DEFAULT: 'hsl(var(--destructive))',

      param($match)
      " " * $match.Value.Length
    foreground: 'hsl(var(--destructive-foreground))'

      param($match)
      " " * $match.Value.Length
    },

      param($match)
      " " * $match.Value.Length
    border: 'hsl(var(--border))',

      param($match)
      " " * $match.Value.Length
    input: 'hsl(var(--input))',

      param($match)
      " " * $match.Value.Length
    ring: 'hsl(var(--ring))',

      param($match)
      " " * $match.Value.Length
    chart: {

      param($match)
      " " * $match.Value.Length
    '1': 'hsl(var(--chart-1))',

      param($match)
      " " * $match.Value.Length
    '2': 'hsl(var(--chart-2))',

      param($match)
      " " * $match.Value.Length
    '3': 'hsl(var(--chart-3))',

      param($match)
      " " * $match.Value.Length
    '4': 'hsl(var(--chart-4))',

      param($match)
      " " * $match.Value.Length
    '5': 'hsl(var(--chart-5))'

      param($match)
      " " * $match.Value.Length
    }

      param($match)
      " " * $match.Value.Length
    },

      param($match)
      " " * $match.Value.Length
    borderRadius: {

      param($match)
      " " * $match.Value.Length
    lg: 'var(--radius)',

      param($match)
      " " * $match.Value.Length
    md: 'calc(var(--radius) - 2px)',

      param($match)
      " " * $match.Value.Length
    sm: 'calc(var(--radius) - 4px)'

      param($match)
      " " * $match.Value.Length
    }

      param($match)
      " " * $match.Value.Length
    }

      param($match)
      " " * $match.Value.Length
    },

      param($match)
      " " * $match.Value.Length
    plugins: [tailwindcssAnimate],
};
export default config;

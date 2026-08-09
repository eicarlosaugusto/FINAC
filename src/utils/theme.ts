import { ThemeColor } from '../types';

export interface ThemeConfig {
  name: string;
  primary: string;
  primaryHover: string;
  bgLight: string;
  textPrimary: string;
  borderPrimary: string;
  badgeBg: string;
  gradient: string;
  glow: string;
}

export const themeMap: Record<ThemeColor, ThemeConfig> = {
  indigo: {
    name: "Índigo Moderno",
    primary: "bg-indigo-600 hover:bg-indigo-700 text-white",
    primaryHover: "hover:bg-indigo-700",
    bgLight: "bg-indigo-50 dark:bg-indigo-950/40",
    textPrimary: "text-indigo-600 dark:text-indigo-400",
    borderPrimary: "border-indigo-500/30",
    badgeBg: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-300",
    gradient: "from-indigo-600 via-purple-600 to-pink-500",
    glow: "shadow-indigo-500/20",
  },
  emerald: {
    name: "Verde Esmeralda",
    primary: "bg-emerald-600 hover:bg-emerald-700 text-white",
    primaryHover: "hover:bg-emerald-700",
    bgLight: "bg-emerald-50 dark:bg-emerald-950/40",
    textPrimary: "text-emerald-600 dark:text-emerald-400",
    borderPrimary: "border-emerald-500/30",
    badgeBg: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300",
    gradient: "from-emerald-600 via-teal-600 to-cyan-500",
    glow: "shadow-emerald-500/20",
  },
  violet: {
    name: "Violeta Tech",
    primary: "bg-violet-600 hover:bg-violet-700 text-white",
    primaryHover: "hover:bg-violet-700",
    bgLight: "bg-violet-50 dark:bg-violet-950/40",
    textPrimary: "text-violet-600 dark:text-violet-400",
    borderPrimary: "border-violet-500/30",
    badgeBg: "bg-violet-100 text-violet-800 dark:bg-violet-900/60 dark:text-violet-300",
    gradient: "from-violet-600 via-fuchsia-600 to-pink-500",
    glow: "shadow-violet-500/20",
  },
  amber: {
    name: "Âmbar Dourado",
    primary: "bg-amber-600 hover:bg-amber-700 text-white",
    primaryHover: "hover:bg-amber-700",
    bgLight: "bg-amber-50 dark:bg-amber-950/40",
    textPrimary: "text-amber-600 dark:text-amber-400",
    borderPrimary: "border-amber-500/30",
    badgeBg: "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-300",
    gradient: "from-amber-500 via-orange-600 to-red-500",
    glow: "shadow-amber-500/20",
  },
  rose: {
    name: "Rosa Elegante",
    primary: "bg-rose-600 hover:bg-rose-700 text-white",
    primaryHover: "hover:bg-rose-700",
    bgLight: "bg-rose-50 dark:bg-rose-950/40",
    textPrimary: "text-rose-600 dark:text-rose-400",
    borderPrimary: "border-rose-500/30",
    badgeBg: "bg-rose-100 text-rose-800 dark:bg-rose-900/60 dark:text-rose-300",
    gradient: "from-rose-600 via-pink-600 to-purple-500",
    glow: "shadow-rose-500/20",
  },
  cyan: {
    name: "Ciano Futurista",
    primary: "bg-cyan-600 hover:bg-cyan-700 text-white",
    primaryHover: "hover:bg-cyan-700",
    bgLight: "bg-cyan-50 dark:bg-cyan-950/40",
    textPrimary: "text-cyan-600 dark:text-cyan-400",
    borderPrimary: "border-cyan-500/30",
    badgeBg: "bg-cyan-100 text-cyan-800 dark:bg-cyan-900/60 dark:text-cyan-300",
    gradient: "from-cyan-600 via-blue-600 to-indigo-500",
    glow: "shadow-cyan-500/20",
  }
};

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout> | undefined;

  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);

    timeout = setTimeout(() => {
      func(...args);
    }, wait);
  };
};

export const isHindiDubbed = (movie: {
  original_language?: string;
  title?: string;
  overview?: string;
}): boolean => {
  if (movie.original_language === "hi") return false;

  const text = `${movie.title ?? ""} ${movie.overview ?? ""}`.toLowerCase();

  return (
    text.includes("hindi dubbed") ||
    text.includes("hindi dub") ||
    text.includes("dubbed in hindi") ||
    text.includes("hindi audio") ||
    text.includes("हिन्दी")
  );
};

export const getPosterUrl = (
  posterPath?: string | null,
  size: "w300" | "w500" | "w780" | "w1280" = "w500"
) => {
  return posterPath ? `https://image.tmdb.org/t/p/${size}${posterPath}` : "";
};
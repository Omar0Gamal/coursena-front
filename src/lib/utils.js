import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function getGradeLabel(grade) {
  if (grade === null || grade === undefined) return "N/A";
  if (typeof grade === "number") {
    switch (grade) {
      case 1:
        return "First Secondary";
      case 2:
        return "Second Secondary";
      case 3:
        return "Third Secondary";
      case 4:
        return "First Preparatory";
      case 5:
        return "Second Preparatory";
      case 6:
        return "Third Preparatory";
      default:
        return "Unknown Grade";
    }
  }
}

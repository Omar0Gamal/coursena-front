import { Star, StarHalf } from "lucide-react";

/**
 * StarRating component to display a rating as stars.
 * @param {number} rating - The rating value (0 to 5)
 * @param {number} maxStars - Maximum number of stars to display (default: 5)
 * @param {string} className - Optional className for the container
 */
export default function StarRating({ rating = 0, maxStars = 5, className = "" }) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  const emptyStars = maxStars - fullStars - (hasHalfStar ? 1 : 0);

  return (
    <div className={`flex items-center gap-0.5 ${className}`}>
      {[...Array(fullStars)].map((_, i) => (
        <Star key={`full-${i}`} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
      ))}
      {hasHalfStar && <StarHalf className="h-4 w-4 fill-yellow-400 text-yellow-400" />}
      {[...Array(emptyStars)].map((_, i) => (
        <Star key={`empty-${i}`} className="h-4 w-4 text-muted-foreground opacity-30" />
      ))}
    </div>
  );
}

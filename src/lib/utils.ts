import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Calculate decayed upvotes based on post creation time
 * Upvotes decay at a rate of 10% every 3 hours
 * @param baseUpvotes - The base upvote count
 * @param createdAt - The post creation timestamp
 * @returns The decayed upvote count
 */
export function calculateDecayedUpvotes(baseUpvotes: number, createdAt: Date): number {
  const now = new Date();
  const hoursElapsed = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60);
  
  // If post was created in the future (shouldn't happen, but handle gracefully)
  if (hoursElapsed < 0) {
    return baseUpvotes;
  }
  
  const decayPeriods = hoursElapsed / 3;
  const decayFactor = Math.pow(0.9, decayPeriods);
  const decayedUpvotes = baseUpvotes * decayFactor;
  
  // Round to nearest integer (upvotes should be whole numbers)
  // Ensure we don't return negative values
  return Math.max(0, Math.round(decayedUpvotes));
}

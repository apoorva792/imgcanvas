import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Generates aLister CSV filename with date format: aLister.dd.mm.yy.name.csv
 * @param name - The descriptive name for the file
 * @returns Formatted filename string
 */
export function generateAListerFilename(name: string): string {
  const today = new Date()
  const day = today.getDate().toString().padStart(2, '0')
  const month = (today.getMonth() + 1).toString().padStart(2, '0')
  const year = today.getFullYear().toString().slice(-2)
  
  return `aLister.${day}.${month}.${year}.${name}.csv`
}

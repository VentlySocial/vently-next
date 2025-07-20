import { toZonedTime, fromZonedTime, formatInTimeZone } from 'date-fns-tz'
import { format, parseISO } from 'date-fns'

/**
 * Timezone-aware date utilities using date-fns-tz
 * This provides a consistent way to handle dates across different timezones
 */

export interface TZDateOptions {
  timeZone?: string
  format?: string
}

export class TZDate {
  private date: Date
  private timeZone: string

  constructor(date: Date | string | number, timeZone: string = 'UTC') {
    this.timeZone = timeZone
    
    if (typeof date === 'string') {
      this.date = parseISO(date)
    } else if (typeof date === 'number') {
      this.date = new Date(date)
    } else {
      this.date = new Date(date)
    }
  }

  /**
   * Create a TZDate from a date string in a specific timezone
   */
  static fromString(dateString: string, timeZone: string = 'UTC'): TZDate {
    return new TZDate(dateString, timeZone)
  }

  /**
   * Create a TZDate from a Date object in a specific timezone
   */
  static fromDate(date: Date, timeZone: string = 'UTC'): TZDate {
    return new TZDate(date, timeZone)
  }

  /**
   * Create a TZDate for the current time in a specific timezone
   */
  static now(timeZone: string = 'UTC'): TZDate {
    return new TZDate(new Date(), timeZone)
  }

  /**
   * Create a TZDate from a timestamp in a specific timezone
   */
  static fromTimestamp(timestamp: number, timeZone: string = 'UTC'): TZDate {
    return new TZDate(timestamp, timeZone)
  }

  /**
   * Get the underlying Date object
   */
  toDate(): Date {
    return this.date
  }

  /**
   * Get the date in the specified timezone
   */
  toZonedDate(): Date {
    return toZonedTime(this.date, this.timeZone)
  }

  /**
   * Convert to UTC
   */
  toUTC(): Date {
    return fromZonedTime(this.date, this.timeZone)
  }

  /**
   * Format the date in the specified timezone
   */
  format(formatString: string = 'yyyy-MM-dd HH:mm:ss'): string {
    return formatInTimeZone(this.date, this.timeZone, formatString)
  }

  /**
   * Format as ISO string
   */
  toISOString(): string {
    return this.date.toISOString()
  }

  /**
   * Get the timezone
   */
  getTimeZone(): string {
    return this.timeZone
  }

  /**
   * Set the timezone
   */
  setTimeZone(timeZone: string): TZDate {
    this.timeZone = timeZone
    return this
  }

  /**
   * Add time to the date
   */
  add(amount: number, unit: 'milliseconds' | 'seconds' | 'minutes' | 'hours' | 'days' | 'weeks' | 'months' | 'years'): TZDate {
    const multipliers = {
      milliseconds: 1,
      seconds: 1000,
      minutes: 60 * 1000,
      hours: 60 * 60 * 1000,
      days: 24 * 60 * 60 * 1000,
      weeks: 7 * 24 * 60 * 60 * 1000,
      months: 30 * 24 * 60 * 60 * 1000, // Approximate
      years: 365 * 24 * 60 * 60 * 1000 // Approximate
    }
    
    this.date = new Date(this.date.getTime() + amount * multipliers[unit])
    return this
  }

  /**
   * Check if the date is in the past
   */
  isPast(): boolean {
    return this.date < new Date()
  }

  /**
   * Check if the date is in the future
   */
  isFuture(): boolean {
    return this.date > new Date()
  }

  /**
   * Check if the date is today
   */
  isToday(): boolean {
    const today = new Date()
    return this.format('yyyy-MM-dd') === format(today, 'yyyy-MM-dd')
  }

  /**
   * Get the difference in milliseconds between this date and another
   */
  diff(other: TZDate | Date): number {
    const otherDate = other instanceof TZDate ? other.toDate() : other
    return this.date.getTime() - otherDate.getTime()
  }

  /**
   * Clone the TZDate
   */
  clone(): TZDate {
    return new TZDate(new Date(this.date), this.timeZone)
  }
}

/**
 * Utility functions for common timezone operations
 */

/**
 * Create a new date in the specified timezone
 */
export function createTZDate(date: Date | string | number, timeZone: string = 'UTC'): TZDate {
  return new TZDate(date, timeZone)
}

/**
 * Format a date in a specific timezone
 */
export function formatInTZ(date: Date | string | number, timeZone: string, formatString: string = 'yyyy-MM-dd HH:mm:ss'): string {
  const tzDate = new TZDate(date, timeZone)
  return tzDate.format(formatString)
}

/**
 * Get current time in a specific timezone
 */
export function nowInTZ(timeZone: string = 'UTC'): TZDate {
  return TZDate.now(timeZone)
}

/**
 * Common timezone constants
 */
export const TIMEZONES: Record<string, string> = {
  UTC: 'UTC',
  EST: 'America/New_York',
  CST: 'America/Chicago',
  MST: 'America/Denver',
  PST: 'America/Los_Angeles',
  GMT: 'Europe/London',
  CET: 'Europe/Paris',
  JST: 'Asia/Tokyo',
  AEST: 'Australia/Sydney'
} as const

/**
 * Common date format constants
 */
export const DATE_FORMATS = {
  ISO: 'yyyy-MM-dd\'T\'HH:mm:ss.SSSxxx',
  DATE: 'yyyy-MM-dd',
  TIME: 'HH:mm:ss',
  DATETIME: 'yyyy-MM-dd HH:mm:ss',
  DISPLAY: 'MMM dd, yyyy',
  DISPLAY_WITH_TIME: 'MMM dd, yyyy HH:mm',
  TIME_ONLY: 'HH:mm',
  MONTH_DAY: 'MMM dd',
  YEAR_MONTH: 'yyyy-MM'
} as const 
/**
 * Converts a date (assumed to be in the given IANA timezone) to a UTC Date object.
 * @param date - The date to convert (Date or string)
 * @param timezone - IANA timezone string (e.g., "America/Los_Angeles")
 * @returns Date in UTC
 */
export function convertToUtc(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), date.getUTCHours(), date.getUTCMinutes(), date.getUTCSeconds()))
}

/**
 * Converts a UTC Date (or string) to a Date object representing the same wall time in the given IANA timezone.
 * The returned Date is suitable for display in the target timezone, but the Date object itself is in local/UTC.
 * @param date - The UTC date to convert (Date or string)
 * @param timezone - IANA timezone string (e.g., "America/Los_Angeles")
 * @returns Date object representing the wall time in the target timezone
 */
export function convertFromUtc(date: Date | string, timezone: string): Date {
  const utcDate = typeof date === 'string' ? new Date(date) : date

  // Get the date parts in the target timezone
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })

  const parts = formatter.formatToParts(utcDate)
  function get(part: string) {
    return parts.find(p => p.type === part)?.value || '00'
  }

  const year = get('year')
  const month = get('month')
  const day = get('day')
  const hour = get('hour')
  const minute = get('minute')
  const second = get('second')

  // Compose a date string as if it were in the target timezone
  const zonedDateString = `${year}-${month}-${day}T${hour}:${minute}:${second}`

  // Parse as local time (JS Date will treat as local)
  return new Date(zonedDateString)
}

/**
 * Alias for convertToUtc for clarity in forms: assumes a date in the given timezone and returns UTC.
 */
export function assumeZonedDateToUtc(date: Date): Date {
  const result = convertToUtc(date)
  console.log("assumeZonedDateToUtc: " + date + " to " + result)
  return result
}

/**
 * Alias for convertFromUtc for clarity in forms: converts a UTC date to a date in the given timezone.
 */
export function utcDateToZoned(date: Date | string, timezone: string): Date {
  const result = convertFromUtc(date, timezone)
  console.log("utcDateToZoned: " + date + " to " + result)
  return result
}
/**
 * Convert a time string in "hh:mm a" format from a given timezone to UTC "hh:mm a".
 * @param time - The time string in "hh:mm a" format (e.g., "02:30 PM")
 * @param date - The reference date (Date | string | number) for correct DST handling
 * @param timeZone - The IANA timezone string (e.g., "America/Los_Angeles")
 * @returns The UTC time string in "hh:mm a" format
 */
export function zonedTimeToUtcTime(
  time: string,
  date: Date | string | number,
  timeZone: string
): { date: Date, time: string } {
  // Parse "hh:mm a" to hours and minutes
  const [timePart, ampm] = time.trim().split(' ');
  if (!timePart || !ampm) return { "date": new Date(), "time": time };
  const parts = timePart.split(':').map(Number);
  let hours = parts[0];
  const minutes = parts[1];
  if (ampm.toLowerCase() === 'pm' && hours < 12) hours += 12;
  if (ampm.toLowerCase() === 'am' && hours === 12) hours = 0;

  // Get the reference date in the target timezone
  const refDate = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  // Create a date in the target timezone with the given time
  const tzDate = new Date(
    refDate.toLocaleString('en-US', { timeZone })
  );
  tzDate.setHours(hours, minutes, 0, 0);

  // Get the UTC time
  const utcHours = tzDate.getUTCHours();
  const utcMinutes = tzDate.getUTCMinutes();

  // Format to "hh:mm a"
  const displayHours = utcHours % 12 || 12;
  const displayMinutes = utcMinutes.toString().padStart(2, '0');
  const displayAmpm = utcHours < 12 ? 'AM' : 'PM';
  return { "date": tzDate, "time": `${displayHours}:${displayMinutes} ${displayAmpm}` };
}

/**
 * Convert a UTC time string in "hh:mm a" format to a time in the given timezone ("hh:mm a").
 * @param utcTime - The UTC time string in "hh:mm a" format (e.g., "09:30 PM")
 * @param date - The reference date (Date | string | number) for correct DST handling
 * @param timeZone - The IANA timezone string (e.g., "America/Los_Angeles")
 * @returns The local time string in "hh:mm a" format for the given timezone
 */
export function utcTimeToZonedTime(
  utcTime: string,
  date: Date | string | number,
  timeZone: string
): { date: Date, time: string } {
  // Parse "hh:mm a" to hours and minutes
  const [timePart, ampm] = utcTime.trim().split(' ');
  if (!timePart || !ampm) return { "date": new Date(), "time": utcTime };
  const parts = timePart.split(':').map(Number);
  let hours = parts[0];
  const minutes = parts[1];
  if (ampm.toLowerCase() === 'pm' && hours < 12) hours += 12;
  if (ampm.toLowerCase() === 'am' && hours === 12) hours = 0;

  // Get the reference date in UTC
  const refDate = typeof date === 'string' || typeof date === 'number' ? new Date(date) : date;
  const utcDate = new Date(Date.UTC(
    refDate.getUTCFullYear(),
    refDate.getUTCMonth(),
    refDate.getUTCDate(),
    hours,
    minutes,
    0,
    0
  ));

  // Convert to target timezone
  const zonedString = utcDate.toLocaleString('en-US', { timeZone });
  const zonedDate = new Date(zonedString);

  // Format to "hh:mm a"
  const displayHours = zonedDate.getHours() % 12 || 12;
  const displayMinutes = zonedDate.getMinutes().toString().padStart(2, '0');
  const displayAmpm = zonedDate.getHours() < 12 ? 'AM' : 'PM';
  return { "date": zonedDate, "time": `${displayHours}:${displayMinutes} ${displayAmpm}` };
}

export function extractTimeString(date: Date): string {
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours < 12 ? 'AM' : 'PM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;    
}

/**
 * Compares two time strings in "hh:mm AM/PM" format.
 * Returns:
 *   -1 if timeA < timeB
 *    0 if timeA == timeB
 *    1 if timeA > timeB
 */
export function compareTimeStrings(timeA: string, timeB: string): number {
  function parseTime(time: string): number {
    const [timePart, ampm] = time.trim().split(' ');
    if (!timePart || !ampm) return NaN;
    const [h, m] = timePart.split(':').map(Number);
    let hours = h;
    if (ampm.toLowerCase() === 'pm' && hours < 12) hours += 12;
    if (ampm.toLowerCase() === 'am' && hours === 12) hours = 0;
    return hours * 60 + m;
  }
  const minutesA = parseTime(timeA);
  const minutesB = parseTime(timeB);
  if (isNaN(minutesA) || isNaN(minutesB)) return 0;
  if (minutesA < minutesB) return -1;
  if (minutesA > minutesB) return 1;
  return 0;
}

/**
 * Returns a Date object by combining a date (year/month/day) and a time string ("hh:mm AM/PM").
 * The returned Date is in the local timezone.
 *
 * @param date - The base date (Date)
 * @param timeString - The time string in "hh:mm AM/PM" format
 * @returns Date with combined date and time
 */
export function dateWithTimeString(date: Date, timeString: string, extraDay?: number): Date {
  const [timePart, ampm] = timeString.trim().split(' ');
  if (!timePart || !ampm) return new Date(date);
  const [h, m] = timePart.split(':').map(Number);
  let hours = h;
  if (ampm.toLowerCase() === 'pm' && hours < 12) hours += 12;
  if (ampm.toLowerCase() === 'am' && hours === 12) hours = 0;
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + (extraDay || 0),
    hours,
    m,
    0,
    0
  );
}

# TZDate Usage Guide

This document explains how to use the TZDate utility class for timezone-aware date handling throughout the Vently project.

## Overview

TZDate is a wrapper around `date-fns-tz` that provides a consistent way to handle dates across different timezones. It replaces direct usage of `new Date()` and `Date.now()` throughout the project.

## Installation

The required dependencies are already installed:
- `date-fns` (v4.1.0)
- `date-fns-tz` (for timezone support)

## Basic Usage

### Import TZDate

```typescript
import { TZDate, TIMEZONES, DATE_FORMATS } from '@/lib/tz-date';
```

### Creating TZDate Instances

```typescript
// Current time in UTC
const now = TZDate.now();

// Current time in a specific timezone
const nowInPST = TZDate.now(TIMEZONES.PST);

// From a Date object
const date = new Date();
const tzDate = TZDate.fromDate(date, TIMEZONES.EST);

// From a string
const tzDateFromString = TZDate.fromString('2024-01-15T10:30:00Z', TIMEZONES.UTC);

// From a timestamp
const tzDateFromTimestamp = TZDate.fromTimestamp(Date.now(), TIMEZONES.CST);
```

### Working with Dates

```typescript
const eventDate = TZDate.now(TIMEZONES.PST);

// Add time
const futureDate = eventDate.add(7, 'days');
const nextHour = eventDate.add(1, 'hours');

// Format dates
const formatted = eventDate.format(DATE_FORMATS.DISPLAY_WITH_TIME);
const isoString = eventDate.toISOString();

// Convert to different timezones
const utcDate = eventDate.toUTC();
const zonedDate = eventDate.toZonedDate();

// Check date properties
const isPast = eventDate.isPast();
const isFuture = eventDate.isFuture();
const isToday = eventDate.isToday();
```

### Utility Functions

```typescript
import { 
  createTZDate, 
  formatInTZ, 
  toZonedTime, 
  fromZonedTime, 
  nowInTZ 
} from '@/lib/tz-date';

// Create a TZDate
const tzDate = createTZDate(new Date(), TIMEZONES.EST);

// Format in timezone
const formatted = formatInTZ(new Date(), TIMEZONES.PST, DATE_FORMATS.DISPLAY);

// Convert to timezone
const pstDate = toZonedTime(new Date(), TIMEZONES.PST);

// Convert from timezone to UTC
const utcDate = fromZonedTime(new Date(), TIMEZONES.EST);

// Current time in timezone
const now = nowInTZ(TIMEZONES.CST);
```

## Common Timezones

```typescript
import { TIMEZONES } from '@/lib/tz-date';

TIMEZONES.UTC      // 'UTC'
TIMEZONES.EST      // 'America/New_York'
TIMEZONES.CST      // 'America/Chicago'
TIMEZONES.MST      // 'America/Denver'
TIMEZONES.PST      // 'America/Los_Angeles'
TIMEZONES.GMT      // 'Europe/London'
TIMEZONES.CET      // 'Europe/Paris'
TIMEZONES.JST      // 'Asia/Tokyo'
TIMEZONES.AEST     // 'Australia/Sydney'
```

## Common Date Formats

```typescript
import { DATE_FORMATS } from '@/lib/tz-date';

DATE_FORMATS.ISO              // 'yyyy-MM-dd\'T\'HH:mm:ss.SSSxxx'
DATE_FORMATS.DATE             // 'yyyy-MM-dd'
DATE_FORMATS.TIME             // 'HH:mm:ss'
DATE_FORMATS.DATETIME         // 'yyyy-MM-dd HH:mm:ss'
DATE_FORMATS.DISPLAY          // 'MMM dd, yyyy'
DATE_FORMATS.DISPLAY_WITH_TIME // 'MMM dd, yyyy HH:mm'
DATE_FORMATS.TIME_ONLY        // 'HH:mm'
DATE_FORMATS.MONTH_DAY        // 'MMM dd'
DATE_FORMATS.YEAR_MONTH       // 'yyyy-MM'
```

## Migration Examples

### Before (using new Date())

```typescript
// Creating current date
const now = new Date();

// Creating date with offset
const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

// Formatting date
const formatted = new Date().toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric'
});
```

### After (using TZDate)

```typescript
// Creating current date
const now = TZDate.now().toDate();

// Creating date with offset
const futureDate = TZDate.now().add(7, 'days').toDate();

// Formatting date
const formatted = TZDate.now().format(DATE_FORMATS.DISPLAY);
```

## Best Practices

1. **Always use TZDate for new date creation**: Replace `new Date()` with `TZDate.now().toDate()`

2. **Use timezone-aware operations**: When working with event times, always specify the timezone

3. **Use utility functions for common operations**: Use `add()`, `format()`, etc. instead of manual calculations

4. **Be consistent with timezone handling**: Use the same timezone throughout related operations

5. **Use predefined formats**: Use `DATE_FORMATS` constants for consistent formatting

## Event-Specific Usage

For events, always consider the timezone:

```typescript
// Event creation
const eventDate = TZDate.now(TIMEZONES.PST)
  .add(7, 'days')
  .add(20, 'hours') // 8 PM
  .toDate();

// Event display
const displayTime = TZDate.fromDate(event.start_date, event.timezone)
  .format(DATE_FORMATS.DISPLAY_WITH_TIME);
```

## Database Operations

When saving to database, always use UTC:

```typescript
// Save in UTC
const utcDate = TZDate.now(TIMEZONES.PST).toUTC();

// Display in local timezone
const localDate = TZDate.fromDate(utcDate, TIMEZONES.PST)
  .format(DATE_FORMATS.DISPLAY);
```

## Testing

When writing tests, you can mock TZDate:

```typescript
// Mock a specific date
const mockDate = TZDate.fromString('2024-01-15T10:30:00Z', TIMEZONES.UTC);
```

This ensures consistent timezone handling across your application and makes it easier to work with dates in different timezones. 
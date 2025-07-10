/**
 * Text sanitization utilities for consistent cleaning of user input
 */

/**
 * Sanitizes text input by trimming whitespace and removing potentially dangerous characters
 * @param text - The text to sanitize
 * @returns The sanitized text
 */
export function sanitizeText(text: string | null | undefined): string {
  if (!text || typeof text !== 'string') {
    return '';
  }
  
  // Trim whitespace
  let sanitized = text.trim();
  
  // Remove null bytes and other control characters (except newlines and tabs)
  sanitized = sanitized.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
  
  // Normalize unicode characters
  sanitized = sanitized.normalize('NFKC');
  
  return sanitized;
}

/**
 * Sanitizes text for HTML display by escaping HTML entities
 * @param text - The text to escape
 * @returns The HTML-escaped text
 */
export function escapeHtml(text: string | null | undefined): string {
  if (!text || typeof text !== 'string') {
    return '';
  }
  
  const htmlEscapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };
  
  return text.replace(/[&<>"'/]/g, (match) => htmlEscapes[match]);
}

/**
 * Sanitizes text for database storage
 * @param text - The text to sanitize
 * @param maxLength - Optional maximum length
 * @returns The sanitized text
 */
export function sanitizeForDatabase(text: string | null | undefined, maxLength?: number): string {
  let sanitized = sanitizeText(text);
  
  if (maxLength && sanitized.length > maxLength) {
    sanitized = sanitized.substring(0, maxLength);
  }
  
  return sanitized;
}

/**
 * Validates and sanitizes email addresses
 * @param email - The email to validate and sanitize
 * @returns The sanitized email or empty string if invalid
 */
export function sanitizeEmail(email: string | null | undefined): string {
  if (!email || typeof email !== 'string') {
    return '';
  }
  
  const sanitized = sanitizeText(email).toLowerCase();
  
  // Basic email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(sanitized)) {
    return '';
  }
  
  return sanitized;
}

/**
 * Sanitizes phone numbers by removing non-digit characters and normalizing format
 * @param phone - The phone number to sanitize
 * @returns The sanitized phone number
 */
export function sanitizePhoneNumber(phone: string | null | undefined): string {
  if (!phone || typeof phone !== 'string') {
    return '';
  }
  
  // Remove all non-digit characters except +
  let sanitized = phone.replace(/[^\d+]/g, '');
  
  // Ensure it starts with + for international format
  if (sanitized.startsWith('1') && sanitized.length === 11) {
    sanitized = '+' + sanitized;
  } else if (!sanitized.startsWith('+') && sanitized.length === 10) {
    sanitized = '+1' + sanitized;
  }
  
  return sanitized;
}

/**
 * Sanitizes text for search queries
 * @param searchText - The search text to sanitize
 * @returns The sanitized search text
 */
export function sanitizeSearchText(searchText: string | null | undefined): string {
  if (!searchText || typeof searchText !== 'string') {
    return '';
  }
  
  let sanitized = sanitizeText(searchText);
  
  // Remove special regex characters that could cause issues
  sanitized = sanitized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  
  return sanitized;
} 
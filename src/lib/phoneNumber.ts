import { ValidationError } from '@/dal/services/base-service';
import { sanitizePhoneNumber } from './text-sanitization';

export const normalizePhoneNumber = (phoneNumber: string): string => {
    // First sanitize the input
    const sanitized = sanitizePhoneNumber(phoneNumber);
    
    if (!sanitized) {
        throw new ValidationError('Phone number must start with a US phone number');
    }
    
    return sanitized;
}

export const isPhoneNumberValid = (phoneNumber: string): boolean => {
    const sanitized = sanitizePhoneNumber(phoneNumber);
    return sanitized.length === 12
}
export interface BookingFormValues {
  name: string;
  contact: string;
  city: 'Bhopal' | 'Indore' | 'Pan-India';
  projectType:
    | 'Brand Identity & Design'
    | 'Reel Production & Events'
    | 'Commercial / UGC Shoot'
    | 'Web Design & Development';
  notes: string;
}

export interface BookingValidationResult {
  valid: boolean;
  errors: Partial<Record<'name' | 'contact' | 'notes', string>>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_DIGITS_RE = /^\+?[0-9\s\-()]{10,16}$/;

export function isValidContactChannel(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) {
    return false;
  }
  if (EMAIL_RE.test(trimmed)) {
    return true;
  }
  const digitCount = trimmed.replace(/\D/g, '').length;
  return PHONE_DIGITS_RE.test(trimmed) && digitCount >= 10 && digitCount <= 13;
}

export function validateBookingForm(values: BookingFormValues): BookingValidationResult {
  const errors: Partial<Record<'name' | 'contact' | 'notes', string>> = {};

  const trimmedName = values.name.trim();
  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name or brand name (at least 2 characters).';
  }

  if (!isValidContactChannel(values.contact)) {
    errors.contact = 'Enter a valid 10-digit phone/WhatsApp number or email address.';
  }

  if (values.notes.trim().length > 500) {
    errors.notes = 'Project brief must be 500 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

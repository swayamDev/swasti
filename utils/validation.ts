export type ContactFormData = {
  name: string;
  email: string;
  message: string;
};

export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  message: 5000,
} as const;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (email: string) => EMAIL_REGEX.test(email.trim());

/** Returns an error message, or null when the form is valid. */
export const validateContactForm = (data: ContactFormData): string | null => {
  if (!data.name.trim() || !data.email.trim() || !data.message.trim()) {
    return "Please fill in all fields.";
  }
  if (!isValidEmail(data.email)) {
    return "Please enter a valid email address.";
  }
  if (data.name.trim().length > CONTACT_LIMITS.name) {
    return `Name must be ${CONTACT_LIMITS.name} characters or fewer.`;
  }
  if (data.email.trim().length > CONTACT_LIMITS.email) {
    return "Please enter a valid email address.";
  }
  if (data.message.trim().length > CONTACT_LIMITS.message) {
    return `Message must be ${CONTACT_LIMITS.message} characters or fewer.`;
  }
  return null;
};

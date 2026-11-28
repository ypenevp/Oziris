export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 20;
const NAME_MAX = 50;
export const CODE_LENGTH = 6;
export const RESEND_SECONDS = 60;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function emailError(value) {
  if (!value) return "validation.emailRequired";
  if (!EMAIL_PATTERN.test(value)) return "validation.emailFormat";
  return null;
}

export function nameError(value, requiredKey) {
  if (!value) return requiredKey;
  if (value.length > NAME_MAX) return "validation.nameTooLong";
  return null;
}

export function newPasswordError(value) {
  if (!value) return "validation.passwordRequired";
  if (value.length < PASSWORD_MIN || value.length > PASSWORD_MAX) return "validation.passwordLength";
  return null;
}

export function confirmPasswordError(password, confirm) {
  if (!confirm) return "validation.confirmRequired";
  if (password !== confirm) return "validation.passwordsMismatch";
  return null;
}

export function codeError(value) {
  return value.length === CODE_LENGTH ? null : "validation.codeLength";
}

export function withoutEmpty(errors) {
  return Object.fromEntries(Object.entries(errors).filter(([, value]) => value));
}

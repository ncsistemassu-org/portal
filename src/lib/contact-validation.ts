export interface ContactValues {
  name: string;
  email: string;
  phone: string;
  message: string;
  website: string;
}

export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const PHONE_RE = /^[+()\d\s.-]{6,20}$/;

export const CONTACT_LIMITS = {
  name: 80,
  email: 160,
  phone: 20,
  message: 1000,
} as const;

/** Client-side mirror of the checks the Edge Function enforces. */
export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const phone = values.phone.trim();
  const message = values.message.trim();

  if (name.length < 2) {
    errors.name = "Indique o seu nome (mínimo 2 caracteres).";
  } else if (name.length > CONTACT_LIMITS.name) {
    errors.name = `Máximo ${CONTACT_LIMITS.name} caracteres.`;
  }

  if (!email) {
    errors.email = "Indique o seu email.";
  } else if (email.length > CONTACT_LIMITS.email || !EMAIL_RE.test(email)) {
    errors.email = "Introduza um email válido, por exemplo nome@empresa.ao.";
  }

  if (phone && !PHONE_RE.test(phone)) {
    errors.phone = "Introduza um telefone válido (ex.: +244 923 000 000).";
  }

  if (message.length < 10) {
    errors.message = "Descreva o pedido com pelo menos 10 caracteres.";
  } else if (message.length > CONTACT_LIMITS.message) {
    errors.message = `Máximo ${CONTACT_LIMITS.message} caracteres.`;
  }

  return errors;
}

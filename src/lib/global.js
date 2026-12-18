import { toast } from "sonner";

export const randomId = () =>
  Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);

/**
 * Validates standard email addresses (letters, digits, dots, hyphens, underscores, plus, valid domain & TLD).
 */
export const isValidEmail = (email) => {
  if (typeof email !== "string") return false;
  const trimmed = email.trim();
  if (!trimmed || trimmed.length > 254) return false;
  if (trimmed.includes("..")) return false;
  return /^[A-Za-z0-9](?:[A-Za-z0-9._%+-]*[A-Za-z0-9])?@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/.test(
    trimmed
  );
};

export const getEmailError = (email) => {
  const trimmed = (email || "").trim();
  if (!trimmed) return "Email address is required.";
  if (!isValidEmail(trimmed)) {
    return "Please enter a valid email address (e.g. name@gmail.com).";
  }
  return "";
};

/**
 * Validates full name: only alphabetic letters and single spaces between words (no numbers or special characters).
 */
export const isValidName = (name) => {
  if (typeof name !== "string") return false;
  const trimmed = name.trim();
  if (trimmed.length < 3 || trimmed.length > 60) return false;
  return /^[A-Za-z]+(?: [A-Za-z]+)*$/.test(trimmed);
};

export const getNameError = (name) => {
  const raw = name || "";
  const trimmed = raw.trim();
  if (!trimmed) return "Full name is required.";
  if (/[^A-Za-z\s]/.test(raw)) {
    return "Invalid name. Only letters and spaces are allowed (no numbers or symbols).";
  }
  if (/\s{2,}/.test(trimmed)) {
    return "Please use only a single space between words.";
  }
  if (trimmed.length < 3) {
    return "Full name must be at least 3 characters.";
  }
  if (trimmed.length > 60) {
    return "Full name cannot exceed 60 characters.";
  }
  return "";
};

/**
 * Evaluates password strength across Weak / Medium / Strong levels.
 */
export const getPasswordChecks = (password = "") => ({
  minLength: password.length >= 8,
  hasUpper: /[A-Z]/.test(password),
  hasLower: /[a-z]/.test(password),
  hasNumber: /\d/.test(password),
  hasSpecial: /[^A-Za-z0-9]/.test(password),
});

export const getPasswordStrength = (password = "") => {
  if (!password) {
    return {
      level: 0,
      label: "",
      color: "bg-muted",
      textColor: "text-muted-foreground",
      checks: getPasswordChecks(""),
      isAcceptable: false,
    };
  }

  const checks = getPasswordChecks(password);
  const score = [
    checks.hasUpper,
    checks.hasLower,
    checks.hasNumber,
    checks.hasSpecial,
  ].filter(Boolean).length;

  if (checks.minLength && score === 4) {
    return {
      level: 3,
      label: "Strong",
      color: "bg-emerald-500",
      textColor: "text-emerald-600 dark:text-emerald-400",
      checks,
      isAcceptable: true,
    };
  }

  if (checks.minLength && score >= 2) {
    return {
      level: 2,
      label: "Medium",
      color: "bg-amber-500",
      textColor: "text-amber-600 dark:text-amber-400",
      checks,
      isAcceptable: true,
    };
  }

  return {
    level: 1,
    label: "Weak",
    color: "bg-rose-500",
    textColor: "text-rose-600 dark:text-rose-400",
    checks,
    isAcceptable: false,
  };
};

export const getPasswordError = (password = "") => {
  if (!password) return "Password is required.";
  const strength = getPasswordStrength(password);
  if (strength.level < 2) {
    return "Password is too weak. Use at least 8 characters with uppercase, lowercase, numbers, or symbols.";
  }
  return "";
};

/**
 * Formats a Date (or ISO string) into local `YYYY-MM-DDTHH:mm` for datetime-local inputs.
 */
export const toLocalDateTimeInput = (value = new Date()) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/**
 * Removes emoji characters so legacy database strings render cleanly without emojis.
 */
export const stripEmojis = (text = "") => {
  if (typeof text !== "string") return "";
  return text
    .replace(
      /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2300}-\u{23FF}\u{FE0F}]/gu,
      ""
    )
    .replace(/\s{2,}/g, " ")
    .trim();
};

export const toCapitalizeCase = (str) =>
  str
    ?.split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ") || "";

export const showToast = (message, type = "info") => toast[type](message);

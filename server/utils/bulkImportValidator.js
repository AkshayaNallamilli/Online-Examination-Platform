// server/utils/bulkImportValidator.js
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail = (email) => {
  return emailRegex.test(email.trim().toLowerCase());
};

export const validateRow = (row, rowIndex) => {
  const errors = [];

  // Check required fields
  if (!row.username || typeof row.username !== "string") {
    errors.push("username is required and must be a string");
  } else if (row.username.trim().length === 0) {
    errors.push("username cannot be empty");
  }

  if (!row.email || typeof row.email !== "string") {
    errors.push("email is required and must be a string");
  } else if (!validateEmail(row.email)) {
    errors.push("invalid email format");
  }

  if (!row.password || typeof row.password !== "string") {
    errors.push("password is required and must be a string");
  } else if (row.password.length < 6) {
    errors.push("password must be at least 6 characters");
  }

  return {
    isValid: errors.length === 0,
    errors,
    rowIndex,
  };
};

export const checkDuplicatesInFile = (rows) => {
  const emailMap = new Map();
  const usernameMap = new Map();
  const duplicates = [];

  rows.forEach((row, idx) => {
    const email = row.email.toLowerCase().trim();
    const username = row.username.trim().toLowerCase();

    if (emailMap.has(email)) {
      duplicates.push({
        rowIndex: idx + 2, // +2 because 1-indexed and header row
        email,
        reason: `duplicate email (also in row ${emailMap.get(email)})`,
      });
    } else {
      emailMap.set(email, idx + 2);
    }

    if (usernameMap.has(username)) {
      duplicates.push({
        rowIndex: idx + 2,
        username,
        reason: `duplicate username (also in row ${usernameMap.get(username)})`,
      });
    } else {
      usernameMap.set(username, idx + 2);
    }
  });

  return duplicates;
};

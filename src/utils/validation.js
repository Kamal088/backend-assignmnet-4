function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validateRegistration({ username, email, password }) {
  const errors = [];
  const safeUsername = cleanString(username);
  const safeEmail = cleanString(email).toLowerCase();

  if (safeUsername.length < 3 || safeUsername.length > 24) {
    errors.push("Username must be between 3 and 24 characters.");
  } else if (!/^[a-zA-Z0-9_.-]+$/.test(safeUsername)) {
    errors.push("Username may contain letters, numbers, dot, underscore and hyphen only.");
  }

  if (safeEmail.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(safeEmail)) {
    errors.push("Enter a valid email address.");
  }

  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    errors.push("Password must be between 8 and 72 characters.");
  }

  return { errors, username: safeUsername, email: safeEmail };
}

function validateNote({ title, content }) {
  const safeTitle = cleanString(title);
  const safeContent = cleanString(content);

  if (!safeTitle || safeTitle.length > 100) {
    return { error: "Title is required and must be at most 100 characters." };
  }
  if (!safeContent || safeContent.length > 10000) {
    return { error: "Content is required and must be at most 10,000 characters." };
  }
  return { title: safeTitle, content: safeContent };
}

module.exports = { cleanString, validateRegistration, validateNote };

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_ROLES = ["student", "librarian", "doctor", "instructor"];
const ALLOWED_RESOURCE_TYPES = ["physical", "digital", "both"];

function validatePasswordStrength(password) {
  if (typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must include at least one letter and one number.";
  }
  return null;
}

function validateRegisterInput({ name, email, password, role }) {
  const errors = {};

  if (typeof name !== "string" || name.trim().length < 3) {
    errors.name = "Enter your full name (at least 3 characters).";
  }

  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email, like name@example.com.";
  }

  const passwordError = validatePasswordStrength(password);
  if (passwordError) {
    errors.password = passwordError;
  }

  if (role !== undefined && !ALLOWED_ROLES.includes(role)) {
    errors.role = "Role must be student, librarian, doctor, or instructor.";
  }

  return errors;
}

function validateLoginInput({ email, password }) {
  const errors = {};

  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (typeof password !== "string" || password.length === 0) {
    errors.password = "Enter your password.";
  }

  return errors;
}

function validateProfileUpdateInput(body) {
  const errors = {};
  const updates = {};

  if (body.name !== undefined) {
    if (typeof body.name !== "string" || body.name.trim().length < 3) {
      errors.name = "Full name must be at least 3 characters.";
    } else {
      updates.name = body.name.trim();
    }
  }

  if (body.email !== undefined) {
    if (typeof body.email !== "string" || !EMAIL_REGEX.test(body.email.trim())) {
      errors.email = "Enter a valid email address.";
    } else {
      updates.email = body.email.trim().toLowerCase();
    }
  }

  if (body.uniId !== undefined && body.universityId === undefined) {
    if (typeof body.uniId !== "string") {
      errors.universityId = "universityId must be text.";
    } else {
      updates.universityId = body.uniId.trim();
    }
  }

  const optionalStrings = ["universityId", "department", "phone"];
  for (const field of optionalStrings) {
    if (body[field] !== undefined) {
      if (typeof body[field] !== "string") {
        errors[field] = `${field} must be text.`;
      } else {
        updates[field] = body[field].trim();
      }
    }
  }

  if (body.bio !== undefined) {
    if (typeof body.bio !== "string") {
      errors.bio = "Bio must be text.";
    } else if (body.bio.trim().length > 300) {
      errors.bio = "Bio must be 300 characters or fewer.";
    } else {
      updates.bio = body.bio.trim();
    }
  }

  if (body.favoriteGenres !== undefined) {
    if (!Array.isArray(body.favoriteGenres)) {
      errors.favoriteGenres = "Favorite genres must be a list.";
    } else {
      updates.favoriteGenres = body.favoriteGenres
        .map((item) => String(item).trim())
        .filter(Boolean)
        .slice(0, 8);
    }
  }

  return { errors, updates };
}

function validateBookInput(body, { isUpdate = false } = {}) {
  const errors = {};
  const data = {};

  if (!isUpdate || body.title !== undefined) {
    if (typeof body.title !== "string" || body.title.trim().length < 2) {
      errors.title = "Title must be at least 2 characters.";
    } else {
      data.title = body.title.trim();
    }
  }

  if (!isUpdate || body.author !== undefined) {
    if (typeof body.author !== "string" || body.author.trim().length < 2) {
      errors.author = "Author name must be at least 2 characters.";
    } else {
      data.author = body.author.trim();
    }
  }

  if (!isUpdate || body.category !== undefined) {
    if (typeof body.category !== "string" || body.category.trim().length < 2) {
      errors.category = "Choose or enter a category.";
    } else {
      data.category = body.category.trim();
    }
  }

  if (!isUpdate || body.description !== undefined) {
    if (typeof body.description !== "string" || body.description.trim().length < 10) {
      errors.description = "Description must be at least 10 characters.";
    } else if (body.description.trim().length > 2000) {
      errors.description = "Description must be 2000 characters or fewer.";
    } else {
      data.description = body.description.trim();
    }
  }

  const optionalTexts = [
    "isbn",
    "publisher",
    "shelfLocation",
    "digitalUrl",
    "digitalExcerpt",
    "coverImage",
  ];
  for (const field of optionalTexts) {
    if (body[field] !== undefined) {
      data[field] = typeof body[field] === "string" ? body[field].trim() : "";
    }
  }

  if (body.resourceType !== undefined) {
    if (!ALLOWED_RESOURCE_TYPES.includes(body.resourceType)) {
      errors.resourceType = "Resource type must be physical, digital, or both.";
    } else {
      data.resourceType = body.resourceType;
    }
  } else if (!isUpdate) {
    data.resourceType = "physical";
  }

  if (body.publishedYear !== undefined && body.publishedYear !== "") {
    const yr = Number(body.publishedYear);
    if (!Number.isInteger(yr) || yr < 1450 || yr > 2100) {
      errors.publishedYear = "Enter a valid year between 1450 and 2100.";
    } else {
      data.publishedYear = yr;
    }
  }

  if (!isUpdate || body.totalCopies !== undefined) {
    const total = Number(body.totalCopies ?? 1);
    if (!Number.isInteger(total) || total < 0) {
      errors.totalCopies = "Total copies must be 0 or more.";
    } else {
      data.totalCopies = total;
    }
  }

  if (body.availableCopies !== undefined) {
    const avail = Number(body.availableCopies);
    if (!Number.isInteger(avail) || avail < 0) {
      errors.availableCopies = "Available copies must be 0 or more.";
    } else {
      data.availableCopies = avail;
    }
  } else if (!isUpdate && data.totalCopies !== undefined) {
    data.availableCopies = data.totalCopies;
  }

  if (
    data.totalCopies !== undefined &&
    data.availableCopies !== undefined &&
    data.availableCopies > data.totalCopies
  ) {
    errors.availableCopies = "Available copies cannot exceed total copies.";
  }

  return { errors, data };
}

function validateReviewInput(body) {
  const errors = {};
  const rating = Number(body?.rating);
  const comment = typeof body?.comment === "string" ? body.comment.trim() : "";

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = "Select a rating between 1 and 5 stars.";
  }

  if (comment.length < 3) {
    errors.comment = "Write a review comment (at least 3 characters).";
  } else if (comment.length > 1000) {
    errors.comment = "Comment must be 1000 characters or fewer.";
  }

  return { errors, rating, comment };
}

module.exports = {
  EMAIL_REGEX,
  ALLOWED_ROLES,
  ALLOWED_RESOURCE_TYPES,
  validatePasswordStrength,
  validateRegisterInput,
  validateLoginInput,
  validateProfileUpdateInput,
  validateBookInput,
  validateReviewInput,
};

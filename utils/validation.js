// utils/validation.js
// Comprehensive validation utilities - scaffolded with GitHub Copilot

/**
 * Validates email format
 * @param {string} email - Email address to validate
 * @returns {boolean} True if valid email format
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validates UK university email (.ac.uk domain)
 * @param {string} email - Email address to validate
 * @returns {boolean} True if valid UK university email
 */
export const validateUniversityEmail = (email) => {
  return validateEmail(email) && email.toLowerCase().endsWith('.ac.uk');
};

/**
 * Validates password strength
 * @param {string} password - Password to validate
 * @returns {object} Validation result with isValid flag and error messages
 */
export const validatePassword = (password) => {
  const errors = [];
  
  if (!password) {
    errors.push('Password is required');
  } else {
    if (password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    }
    if (password.length > 100) {
      errors.push('Password must be less than 100 characters');
    }
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validates event title
 * @param {string} title - Event title to validate
 * @returns {object} Validation result
 */
export const validateEventTitle = (title) => {
  const errors = [];
  
  if (!title || !title.trim()) {
    errors.push('Event title is required');
  } else if (title.trim().length < 5) {
    errors.push('Event title must be at least 5 characters');
  } else if (title.trim().length > 100) {
    errors.push('Event title must be less than 100 characters');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validates event description
 * @param {string} description - Event description to validate
 * @returns {object} Validation result
 */
export const validateEventDescription = (description) => {
  const errors = [];
  
  if (!description || !description.trim()) {
    errors.push('Event description is required');
  } else if (description.trim().length < 20) {
    errors.push('Event description must be at least 20 characters');
  } else if (description.trim().length > 1000) {
    errors.push('Event description must be less than 1000 characters');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validates event date
 * @param {Date|string} date - Event date to validate
 * @returns {object} Validation result
 */
export const validateEventDate = (date) => {
  const errors = [];
  
  if (!date) {
    errors.push('Event date is required');
  } else {
    const eventDate = new Date(date);
    const now = new Date();
    
    if (isNaN(eventDate.getTime())) {
      errors.push('Invalid date format');
    } else if (eventDate < now) {
      errors.push('Event date must be in the future');
    } else if (eventDate > new Date(now.getFullYear() + 2, now.getMonth(), now.getDate())) {
      errors.push('Event date must be within 2 years');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validates event location
 * @param {string} location - Event location to validate
 * @returns {object} Validation result
 */
export const validateEventLocation = (location) => {
  const errors = [];
  
  if (!location || !location.trim()) {
    errors.push('Event location is required');
  } else if (location.trim().length < 3) {
    errors.push('Event location must be at least 3 characters');
  } else if (location.trim().length > 200) {
    errors.push('Event location must be less than 200 characters');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validates complete event form data
 * @param {object} eventData - Complete event data object
 * @returns {object} Validation result with field-specific errors
 */
export const validateEventForm = (eventData) => {
  const fieldErrors = {};
  
  const titleValidation = validateEventTitle(eventData.title);
  if (!titleValidation.isValid) {
    fieldErrors.title = titleValidation.errors[0];
  }

  const descriptionValidation = validateEventDescription(eventData.description);
  if (!descriptionValidation.isValid) {
    fieldErrors.description = descriptionValidation.errors[0];
  }

  const dateValidation = validateEventDate(eventData.date);
  if (!dateValidation.isValid) {
    fieldErrors.date = dateValidation.errors[0];
  }

  const locationValidation = validateEventLocation(eventData.location);
  if (!locationValidation.isValid) {
    fieldErrors.location = locationValidation.errors[0];
  }

  if (!eventData.society || !eventData.society.trim()) {
    fieldErrors.society = 'Society name is required';
  }

  if (!eventData.category) {
    fieldErrors.category = 'Event category is required';
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    errors: fieldErrors
  };
};

/**
 * Sanitizes user input by removing potentially dangerous characters
 * @param {string} input - User input to sanitize
 * @returns {string} Sanitized input
 */
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, ''); // Remove event handlers
};

/**
 * Validates URL format
 * @param {string} url - URL to validate
 * @returns {boolean} True if valid URL
 */
export const validateUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validates image URL and file type
 * @param {string} url - Image URL to validate
 * @returns {object} Validation result
 */
export const validateImageUrl = (url) => {
  const errors = [];
  
  if (!url) {
    return { isValid: true, errors }; // Image is optional
  }

  if (!validateUrl(url)) {
    errors.push('Invalid image URL format');
  } else {
    const validExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
    const hasValidExtension = validExtensions.some(ext => 
      url.toLowerCase().includes(ext)
    );
    
    if (!hasValidExtension) {
      errors.push('Image must be JPG, PNG, GIF, or WebP format');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validates display name
 * @param {string} name - Display name to validate
 * @returns {object} Validation result
 */
export const validateDisplayName = (name) => {
  const errors = [];
  
  if (!name || !name.trim()) {
    errors.push('Name is required');
  } else if (name.trim().length < 2) {
    errors.push('Name must be at least 2 characters');
  } else if (name.trim().length > 50) {
    errors.push('Name must be less than 50 characters');
  } else if (!/^[a-zA-Z\s'-]+$/.test(name)) {
    errors.push('Name can only contain letters, spaces, hyphens, and apostrophes');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Password strength calculator
 * @param {string} password - Password to assess
 * @returns {object} Strength assessment with score and feedback
 */
export const calculatePasswordStrength = (password) => {
  let score = 0;
  const feedback = [];

  if (!password) {
    return { score: 0, strength: 'None', feedback: ['Password is required'] };
  }

  // Length check
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (password.length >= 16) score += 1;

  // Character variety
  if (/[a-z]/.test(password)) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^a-zA-Z0-9]/.test(password)) score += 1;

  // Determine strength
  let strength;
  if (score < 3) {
    strength = 'Weak';
    feedback.push('Consider adding more characters and variety');
  } else if (score < 5) {
    strength = 'Medium';
    feedback.push('Good password, but could be stronger');
  } else if (score < 7) {
    strength = 'Strong';
    feedback.push('Great password!');
  } else {
    strength = 'Very Strong';
    feedback.push('Excellent password!');
  }

  return { score, strength, feedback };
};
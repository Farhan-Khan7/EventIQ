// Remove leading spaces while a person types.
export function trimLeadingSpaces(value) {
  return value.replace(/^\s+/, '');
}

// Trim edges and collapse repeated spaces for names and titles.
export function cleanWords(value) {
  return value.trim().replace(/\s+/g, ' ');
}

// Return the email in the format used by the app.
export function cleanEmail(value) {
  return value.trim().toLowerCase();
}

export function validateEmail(value) {
  const email = cleanEmail(value);
  if (!email) return 'Email is required.';
  if (email.length > 100) return 'Email must be 100 characters or fewer.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address.';
  return '';
}

export function validateUsername(value) {
  const username = cleanWords(value);
  if (username.length < 2 || username.length > 30) return 'Username must be 2 to 30 characters.';
  if (!/^[A-Za-z0-9]+(?: [A-Za-z0-9]+)*$/.test(username)) {
    return 'Use letters, numbers, and single spaces only.';
  }
  return '';
}

export function validatePassword(value) {
  if (value.length < 8 || value.length > 64) return 'Password must be 8 to 64 characters.';
  if (/\s/.test(value)) return 'Password cannot contain spaces.';
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Use at least one letter and one number.';
  return '';
}

export function validateEventTitle(value) {
  const title = cleanWords(value);
  if (title.length < 3 || title.length > 100) return 'Title must be 3 to 100 characters.';
  return '';
}

export function validateDescription(value) {
  const description = value.trim();
  if (description.length < 10 || description.length > 1000) {
    return 'Description must be 10 to 1000 characters.';
  }
  return '';
}

export function validateLocation(value) {
  const location = cleanWords(value);
  if (location.length < 3 || location.length > 100) return 'Location must be 3 to 100 characters.';
  return '';
}

export function validateSearch(value) {
  if (value.trim().length > 50) return 'Search must be 50 characters or fewer.';
  return '';
}

export function validateImageUrl(value) {
  const imageUrl = value.trim();
  if (imageUrl.length > 500) return 'Image URL must be 500 characters or fewer.';
  if (!/^https?:\/\/\S+$/i.test(imageUrl)) return 'Enter a valid http or https image URL.';
  return '';
}

export function validateNumber(value, minimum, maximum, label) {
  if (!/^\d+$/.test(value)) return `${label} must contain digits only.`;
  const number = Number(value);
  if (number < minimum || number > maximum) {
    return `${label} must be between ${minimum} and ${maximum}.`;
  }
  return '';
}

export function validateSeats(value) {
  return validateNumber(value, 1, 10, 'Seats');
}

export function validateTicketPrice(value) {
  return validateNumber(value, 0, 100000, 'Ticket price');
}

export function validateTotalSeats(value) {
  return validateNumber(value, 1, 10000, 'Total seats');
}

export function validateOtp(value) {
  if (!/^\d{6}$/.test(value)) return 'Enter the 6-digit code.';
  return '';
}

export function validateFutureDate(value) {
  if (!value) return 'Event date is required.';
  const date = new Date(value);
  if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
    return 'Choose a future date.';
  }
  return '';
}

// Client-side rules that MATCH the backend validators (the backend is still the source of truth)
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export function validateSignup({ username, email, password }) {
  const e = {};
  if (!username.trim()) e.username = 'Username is required';
  else if (!/^[a-zA-Z0-9_]{3,30}$/.test(username.trim())) e.username = '3-30 characters: letters, numbers or _';
  if (!email.trim()) e.email = 'Email is required';
  else if (!EMAIL_RE.test(email.trim())) e.email = 'Invalid email format';
  if (!password) e.password = 'Password is required';
  else if (password.length < 8 || password.length > 64) e.password = 'Password must be 8-64 characters';
  else if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password))
    e.password = 'Needs an uppercase letter, a lowercase letter and a number';
  return e;
}

export function validateEmployee(f) {
  const e = {};
  if (!f.first_name.trim()) e.first_name = 'First name is required';
  if (!f.last_name.trim()) e.last_name = 'Last name is required';
  if (!f.email.trim()) e.email = 'Email is required';
  else if (!EMAIL_RE.test(f.email.trim())) e.email = 'Invalid email format';
  if (f.position.trim().length < 2) e.position = 'Position must be at least 2 characters';
  if (f.department.trim().length < 2) e.department = 'Department must be at least 2 characters';
  if (!f.salary || Number(f.salary) <= 0) e.salary = 'Salary must be a positive number';
  if (!f.date_of_joining) e.date_of_joining = 'Date of joining is required';
  return e;
}

export function validateImage(file) {
  if (!file) return '';
  if (!IMAGE_TYPES.includes(file.type)) return 'Only JPEG, PNG or WebP images are allowed';
  if (file.size > MAX_IMAGE_BYTES) return 'Image must be 2 MB or smaller';
  return '';
}

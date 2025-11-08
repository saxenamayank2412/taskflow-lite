// modules/validation.js
export function validateTaskInput(text = '') {
  const trimmed = String(text).trim();
  if (!trimmed) {
    // simple UI feedback via alert for this small project
    alert('Task cannot be empty.');
    return false;
  }
  if (trimmed.length > 200) {
    alert('Task too long. Max 200 characters.');
    return false;
  }
  return true;
}

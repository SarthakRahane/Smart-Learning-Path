// ================================================================
//  SMART LEARNING PATH — backend/validate.js
//
//  Reusable input-validation helper functions.
//  Lives in backend/ alongside server.js and the route files.
//
//  HOW TO IMPORT from a route file (e.g. contact.js):
//    const { isValidEmail, sanitiseString } = require('./validate');
//
//  Note: use './validate' (same folder), NOT '../validate'
//  because all files now live directly in backend/ — there is
//  no routes/ subfolder.
//
//  EXAMPLE USE INSIDE A ROUTE:
//    const { name, email } = req.body;
//
//    if (!isValidEmail(email)) {
//      return res.status(400).json({ error: 'Invalid email address' });
//    }
//
//    const cleanName = sanitiseString(name, 100);
// ================================================================

'use strict';

// ── Email address validator ─────────────────────────────────────
// Returns true if the value looks like a valid email address.
// Uses a simple regex that works for all common email formats.
function isValidEmail(email) {
  if (!email || typeof email !== 'string') { return false; }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

// ── String sanitiser ───────────────────────────────────────────
// 1. Trims leading/trailing whitespace
// 2. Strips HTML and script tags (prevents basic XSS injection)
// 3. Truncates to maxLength characters
//
// This is a lightweight sanitiser suitable for a college project.
// For production, use a dedicated library like DOMPurify or he.
function sanitiseString(str, maxLength = 1000) {
  if (!str || typeof str !== 'string') { return ''; }
  return str
    .trim()
    .replace(/<[^>]*>/g, '')      // remove HTML tags, e.g. <script>
    .substring(0, maxLength);     // enforce maximum length
}

// ── Presence check ─────────────────────────────────────────────
// Returns true if the value is a non-null, non-empty string.
// Also works for numbers and booleans (converts to string first).
function isPresent(value) {
  return value !== null &&
         value !== undefined &&
         String(value).trim().length > 0;
}

// ── Minimum length check ───────────────────────────────────────
// Returns true if the trimmed string is at least `min` characters.
function minLength(value, min) {
  return String(value || '').trim().length >= min;
}

// ── Non-empty array check ──────────────────────────────────────
// Returns true if the value is an array with at least one element.
function isNonEmptyArray(value) {
  return Array.isArray(value) && value.length > 0;
}

// Export all helpers so route files can import what they need
module.exports = {
  isValidEmail,
  sanitiseString,
  isPresent,
  minLength,
  isNonEmptyArray
};

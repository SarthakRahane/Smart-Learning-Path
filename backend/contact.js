// ================================================================
//  SMART LEARNING PATH — backend/contact.js
//
//  Handles:
//    POST   /api/contact        → save a new contact form message
//    GET    /api/contact        → list all saved messages (newest first)
//    GET    /api/contact/:id    → get one message by its ID
//    DELETE /api/contact/:id    → delete a message by its ID
//
//  HOW IT WORKS:
//  ─────────────
//  1. Validates required fields: name (≥2 chars), email (valid format),
//     message (≥10 chars)
//  2. Builds a message object with a unique ID and timestamp
//  3. Reads the current array from messages.json
//  4. Appends the new message and writes the array back
//  5. Returns a success JSON response
//
//  WHERE IS messages.json?
//  ───────────────────────
//  messages.json lives in backend/ — the SAME folder as this file.
//
//  FIX 3 — CORRECTED FILE PATH
//
//  BEFORE (broken — assumed this file was inside a routes/ subfolder):
//    path.join(__dirname, '../messages.json')
//    __dirname  = .../backend/routes   (subfolder that doesn't exist)
//    '../'      = .../backend/         (one level up)
//    Result     = .../backend/messages.json  ← happened to work IF
//                 routes/ existed, but __dirname was wrong all along
//
//  AFTER (correct — this file IS in backend/ directly):
//    path.join(__dirname, 'messages.json')
//    __dirname  = .../backend           (same folder as server.js)
//    Result     = .../backend/messages.json  ← always correct
//
//  REQUEST BODY (POST /api/contact):
//  {
//    "name":    "Rahul Sharma",           // required, min 2 chars
//    "email":   "rahul@example.com",      // required, valid format
//    "message": "I would like to hire you",// required, min 10 chars
//    "subject": "Freelance Project",      // optional
//    "type":    "freelance"               // optional
//  }
//
//  SUCCESS RESPONSE:
//  {
//    "status":    "success",
//    "message":   "Message saved successfully! ...",
//    "messageId": "msg_1234567890_abc12",
//    "savedAt":   "15 March 2025"
//  }
// ================================================================

'use strict';

const express = require('express');
const router  = express.Router();
const fs      = require('fs');    // built-in Node.js — no install needed
const path    = require('path'); // built-in Node.js — no install needed

// ────────────────────────────────────────────────────────────────
//  FIX 3 — MESSAGES FILE PATH
//
//  This file (contact.js) lives in:
//    .../Smart Learning Path/backend/contact.js
//
//  So __dirname resolves to:
//    .../Smart Learning Path/backend/
//
//  messages.json is in the SAME folder, so the path is simply:
//    path.join(__dirname, 'messages.json')
//
//  No '../' needed — we are NOT inside a subdirectory.
// ────────────────────────────────────────────────────────────────
const MESSAGES_FILE = path.join(__dirname, 'messages.json');

// ── Helper: read all messages from messages.json ────────────────
function readMessages() {
  try {
    // If the file does not exist yet, return an empty array safely
    if (!fs.existsSync(MESSAGES_FILE)) {
      return [];
    }
    const raw = fs.readFileSync(MESSAGES_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading messages.json:', err.message);
    return []; // never crash — return empty array on any error
  }
}

// ── Helper: write updated messages array back to messages.json ──
function writeMessages(messages) {
  try {
    // Pretty-print with 2-space indent so the file is human-readable
    fs.writeFileSync(
      MESSAGES_FILE,
      JSON.stringify(messages, null, 2),
      'utf8'
    );
    return true;
  } catch (err) {
    console.error('Error writing messages.json:', err.message);
    return false;
  }
}

// ── Helper: generate a unique message ID ─────────────────────────
// Combines a millisecond timestamp with a 5-char random string.
// Virtually guaranteed to be unique for any reasonable usage.
function generateId() {
  const rand = Math.random().toString(36).substring(2, 7);
  return `msg_${Date.now()}_${rand}`;
}

// ── Helper: validate email address format ───────────────────────
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ================================================================
//  POST /api/contact
//  Validate input → build message object → save to messages.json
// ================================================================
router.post('/', (req, res) => {

  // 1. Extract fields from the JSON body
  const { name, email, message, subject, type } = req.body;

  // 2. Validate each required field and collect all errors at once
  const errors = {};

  if (!name || name.trim().length < 2) {
    errors.name = 'Name is required (at least 2 characters)';
  }
  if (!email || !isValidEmail(email.trim())) {
    errors.email = 'A valid email address is required';
  }
  if (!message || message.trim().length < 10) {
    errors.message = 'Message is required (at least 10 characters)';
  }

  // If any field failed validation, send all errors back at once
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      status: 'error',
      errors: errors,
      tip:    'Fix the highlighted fields and try again'
    });
  }

  // 3. Build the message object to store
  const newMessage = {
    id:      generateId(),
    name:    name.trim(),
    email:   email.trim().toLowerCase(),
    subject: (subject || 'No subject').trim(),
    type:    type || 'general',
    message: message.trim(),
    // ISO 8601 string — precise, sortable, timezone-aware
    timestamp: new Date().toISOString(),
    // Human-readable date string for display purposes
    date: new Date().toLocaleDateString('en-IN', {
      day: '2-digit', month: 'long', year: 'numeric'
    }),
    read: false  // reserved for a future admin panel feature
  };

  // 4. Load existing messages, append new one, and save
  const allMessages = readMessages();
  allMessages.push(newMessage);

  const saved = writeMessages(allMessages);
  if (!saved) {
    return res.status(500).json({
      status:  'error',
      message: 'Could not save your message. Please try again.'
    });
  }

  // 5. Log confirmation and return success response
  console.log(`  ✉️   Message saved — From: ${newMessage.name} <${newMessage.email}>`);
  console.log(`       Subject : ${newMessage.subject}`);
  console.log(`       ID      : ${newMessage.id}`);

  return res.status(201).json({
    status:    'success',
    message:   'Message saved successfully! We will get back to you within 24 hours.',
    messageId: newMessage.id,
    savedAt:   newMessage.date
  });
});

// ================================================================
//  GET /api/contact
//  Return all saved messages, sorted newest first.
//  This is an admin/debug endpoint. Add authentication before
//  using this in a real production app.
// ================================================================
router.get('/', (req, res) => {
  const messages = readMessages();

  // Sort by timestamp descending (newest first)
  messages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return res.json({
    count:    messages.length,
    messages: messages
  });
});

// ================================================================
//  GET /api/contact/:id
//  Return a single message by its unique ID.
// ================================================================
router.get('/:id', (req, res) => {
  const messages = readMessages();
  const found    = messages.find(m => m.id === req.params.id);

  if (!found) {
    return res.status(404).json({
      error: `No message found with ID "${req.params.id}"`
    });
  }
  return res.json(found);
});

// ================================================================
//  DELETE /api/contact/:id
//  Delete a message by its unique ID.
// ================================================================
router.delete('/:id', (req, res) => {
  const id      = req.params.id;
  let messages  = readMessages();
  const before  = messages.length;

  messages = messages.filter(m => m.id !== id);

  if (messages.length === before) {
    return res.status(404).json({ error: `Message "${id}" not found` });
  }

  writeMessages(messages);
  return res.json({ status: 'success', message: `Message "${id}" deleted` });
});

module.exports = router;

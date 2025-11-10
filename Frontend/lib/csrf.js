import crypto from "crypto";

export function generateCSRFToken() {
  return crypto.randomBytes(32).toString("hex");
}

export function validateCSRFToken(sent, expected) {
  return sent && expected && sent === expected;
}

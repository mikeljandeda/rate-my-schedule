import jwt from 'jsonwebtoken';

const SECRET_KEY = process.env.JWT_SECRET || "replace_with_strong_secret";

export function generateJWT(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });
}

export function verifyJWT(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}




/**
 * Sign a JWT token
 * @param {Object} payload - e.g., { user_email, user_name }
 * @param {string | number} expiresIn - default "6w"
 */
export function signToken(payload, expiresIn = "6w") {
  return jwt.sign(payload, SECRET_KEY, { expiresIn });
}

/**
 * Verify a JWT token
 * @param {string} token
 * @returns Decoded payload or null if invalid
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET_KEY); // throws if invalid or expired
  } catch (err) {
    return null;
  }
}

/**
 * Check if a token is expired
 * @param {string} token
 * @returns {boolean} true if expired, false if valid or invalid
 */
export function isTokenExpired(token) {
  try {
    const decoded = jwt.verify(token, SECRET_KEY); // throws if expired or invalid
    return false; // valid token is not expired
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return true; // token is expired
    }
    return false; // token invalid for other reasons
  }
}

/**
 * Extract user_email and user_name from JWT token
 * @param {string} token
 * @returns {Object|null} { user_email, user_name } or null if invalid
 */
export function extractUserFromToken(token) {
  try {
    const payload = jwt.verify(token, SECRET_KEY); // verify token
    const { user_email, username , fullname} = payload;
    return { user_email, username, fullname };
  } catch {
    return null; // invalid or expired token
  }
}

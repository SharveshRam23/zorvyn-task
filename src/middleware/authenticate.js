const jwt = require("jsonwebtoken");
const { unauthorized } = require("../utils/apiResponse");

/**
 * authenticate — verifies the Bearer JWT on every protected route.
 * On success, attaches the decoded payload to req.user.
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return unauthorized(res, "No token provided. Please log in.");
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, email, role }
    next();
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return unauthorized(res, "Token expired. Please log in again.");
    }
    return unauthorized(res, "Invalid token.");
  }
};

module.exports = authenticate;

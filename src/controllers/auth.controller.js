const authService = require("../services/auth.service");
const { created, success, error } = require("../utils/apiResponse");

const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    return created(res, result, "Account created successfully.");
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    return success(res, result, "Login successful.");
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login };

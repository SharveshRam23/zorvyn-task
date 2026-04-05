const userService = require("../services/user.service");
const { success } = require("../utils/apiResponse");

const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    return success(res, users, `${users.length} user(s) found.`);
  } catch (err) {
    next(err);
  }
};

const updateRole = async (req, res, next) => {
  try {
    const updated = await userService.updateRole(
      req.user.id,
      parseInt(req.params.id),
      req.body
    );
    return success(res, updated, "User role updated.");
  } catch (err) {
    next(err);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const updated = await userService.updateStatus(
      req.user.id,
      parseInt(req.params.id),
      req.body
    );
    return success(res, updated, "User status updated.");
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, updateRole, updateStatus };

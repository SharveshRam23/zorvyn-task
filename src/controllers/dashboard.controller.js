const dashService = require("../services/dashboard.service");
const { success } = require("../utils/apiResponse");

const getSummary = async (req, res, next) => {
  try {
    const data = await dashService.getSummary();
    return success(res, data, "Dashboard summary fetched.");
  } catch (err) {
    next(err);
  }
};

const getByCategory = async (req, res, next) => {
  try {
    const data = await dashService.getByCategory();
    return success(res, data, "Category breakdown fetched.");
  } catch (err) {
    next(err);
  }
};

const getTrends = async (req, res, next) => {
  try {
    const data = await dashService.getTrends(req.query);
    return success(res, data, "Monthly trends fetched.");
  } catch (err) {
    next(err);
  }
};

const getRecent = async (req, res, next) => {
  try {
    const data = await dashService.getRecent();
    return success(res, data, "Recent transactions fetched.");
  } catch (err) {
    next(err);
  }
};

module.exports = { getSummary, getByCategory, getTrends, getRecent };

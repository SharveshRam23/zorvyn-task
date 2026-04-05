const txService = require("../services/transaction.service");
const { success, created } = require("../utils/apiResponse");

const getAll = async (req, res, next) => {
  try {
    const result = await txService.getAll(req.query);
    return success(res, result, "Transactions fetched.");
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const tx = await txService.getById(parseInt(req.params.id));
    return success(res, tx);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const tx = await txService.create(req.user.id, req.body);
    return created(res, tx, "Transaction created.");
  } catch (err) {
    next(err);
  }
};

const update = async (req, res, next) => {
  try {
    const tx = await txService.update(req.user.id, parseInt(req.params.id), req.body);
    return success(res, tx, "Transaction updated.");
  } catch (err) {
    next(err);
  }
};

const softDelete = async (req, res, next) => {
  try {
    const result = await txService.softDelete(req.user.id, parseInt(req.params.id));
    return success(res, result, "Transaction deleted (soft).");
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, softDelete };

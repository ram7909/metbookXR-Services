const httpStatus = require('http-status');
const { Account, TaxRate } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * Create a account
 * @param {Object} accountBody
 * @returns {Promise<Account>}
 */
const createAccount = async (accountBody) => Account.create(accountBody);

/**
 * Get All accounts
 * @returns {Promise<Account>}
 */
const getAllAccounts = async () => {
    return Account.find();
  };

/**
 * Get account by id
 * @param {ObjectId} id
 * @returns {Promise<Account>}
 */
const getAccountById = async (id) => {
  return Account.findById(id);
};

/**
 * Update account by id
 * @param {ObjectId} accountId
 * @param {Object} updateBody
 * @returns {Promise<Account>}
 */
const updateAccountById = async (accountId, updateBody) => {
  const account = await getAccountById(accountId);
  if (!account) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Account not found');
  }
  Object.assign(account, updateBody);
  await account.save();
  return account;
};

/**
 * Delete account by id
 * @param {ObjectId} accountId
 * @returns {Promise<Account>}
 */
const deleteAccountById = async (accountId) => {
  const account = await getAccountById(accountId);
  if (!account) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Account not found');
  }
  await account.remove();
  return account;
};

const getAccount = async () => {
    const account = await Account.findOne();
    // if (!account) {
    //   throw new ApiError(httpStatus.NOT_FOUND, 'account not found');
    // }
    return account;
  };

/**
 * Create a taxrate
 * @param {Object} taxrateBody
 * @returns {Promise<TaxRate>}
 */
const createTaxRate = async (taxrateBody) => TaxRate.create(taxrateBody);

/**
 * Get taxrate by id
 * @param {ObjectId} id
 * @returns {Promise<TaxRate>}
 */
const getTaxRateById = async (id) => {
  return TaxRate.findById(id);
};


/**
 * Update taxrate by id
 * @param {ObjectId} taxrateId
 * @param {Object} updateBody
 * @returns {Promise<TaxRate>}
 */
const updateTaxRateById = async (taxrateId, updateBody) => {
  const taxRate = await getTaxRateById(taxrateId);
  if (!taxRate) {
    throw new ApiError(httpStatus.NOT_FOUND, 'TaxRate not found');
  }
  Object.assign(taxRate, updateBody);
  await taxRate.save();
  return taxRate;
};

/**
 * Delete taxrate by id
 * @param {ObjectId} taxrateId
 * @returns {Promise<TaxRate>}
 */
const deleteTaxRateById = async (taxrateId) => {
  const taxrate = await getTaxRateById(taxrateId);
  if (!taxrate) {
    throw new ApiError(httpStatus.NOT_FOUND, 'TaxRate not found');
  }
  await taxrate.remove();
  return taxrate;
};


/**
 * Get All TaxRates
 * @returns {Promise<TaxRate>}
 */
const getAllTaxRates = async () => {
    return TaxRate.find();
  };


  const getTaxRate = async () => {
    const taxrate = await TaxRate.findOne();
    // if (!taxrate) {
    //   throw new ApiError(httpStatus.NOT_FOUND, 'taxrate not found');
    // }
    return taxrate;
  };

module.exports = {
  createAccount,
  getAccountById,
  updateAccountById,
  deleteAccountById,
  getAllAccounts,
  getAccount,
  createTaxRate,
  getTaxRateById,
  updateTaxRateById,
  deleteTaxRateById,
  getAllTaxRates,
  getTaxRate
};

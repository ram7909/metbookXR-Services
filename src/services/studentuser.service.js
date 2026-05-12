const httpStatus = require('http-status');
const { Student } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * Get user by id
 * @param {ObjectId} id
 * @returns {Promise<User>}
 */
const getUserById = async (id) => {
  return Student.findById(id);
};

/**
 * Get studentUser by username
 * @param {string} username
 * @returns {Promise<StudentUser>}
 */
const getUserByUsername = async (username, schoolId) => {
  return Student.findOne({ username: username, schoolId: schoolId });
};


module.exports = {
  getUserByUsername,
  getUserById
};

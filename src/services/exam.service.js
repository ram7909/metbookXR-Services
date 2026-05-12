const httpStatus = require('http-status');
const { User, Exam } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * Create a exam
 * @param {Object} examBody
 * @returns {Promise<Exam>}
 */
const createExam = async (examBody) => Exam.create(examBody);

/**
 * Query for exams
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const queryExams = async (filter, options) => {
  const exams = await Exam.paginate(filter, options);
  return exams;
};


/**
 * Get exam by id
 * @param {ObjectId} id
 * @returns {Promise<Exam>}
 */
const getExamById = async (id) => {
  return Exam.findById(id);
};


/**
 * Update exam by id
 * @param {ObjectId} examId
 * @param {Object} updateBody
 * @returns {Promise<Exam>}
 */
const updateExamById = async (examId, updateBody) => {
  const exam = await getExamById(examId);
  if (!exam) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Exam not found');
  }
  Object.assign(exam, updateBody);
  await exam.save();
  return exam;
};

/**
 * Delete exam by id
 * @param {ObjectId} examId
 * @returns {Promise<Exam>}
 */
const deleteExamById = async (examId) => {
  const exam = await getExamById(examId);
  if (!exam) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Exam not found');
  }
  await exam.remove();
  return exam;
};



module.exports = {
  createExam,
  queryExams,
  getExamById,
  updateExamById,
  deleteExamById,
};

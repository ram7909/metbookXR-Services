const httpStatus = require('http-status');
const {School } = require('../models');
const ApiError = require('../utils/ApiError');
const config = require('../config/config');


/**
 * Create a school
 * @param {Object} schoolBody
 * @returns {Promise<School>}
 */
const createSchool = async (schoolBody) => {
  if (await School.isEmailTaken(schoolBody.email)) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Email already registered');
  }
  return School.create(schoolBody);
};

/**
 * Query for schools
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc) e.g. sortBy=createdAt:asc
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const querySchools = async (filter, options) => {
  const schools = await School.paginate(filter, options);
  return schools;
};

/**
 * Get All public schools
 * @returns {Promise<PublicSchool>}
 */
const getPublicSchools = async () => {
  return School.find({}, { name: 1,  _id: 1 });
};

/**
 * Get school by id
 * @param {ObjectId} id
 * @returns {Promise<Plan>}
 */
const getSchoolById = async (id) => {
  return School.findById(id);
};

/**
 * Get school by email
 * @param {string} email
 * @returns {Promise<School>}
 */
const getSchoolByEmail = async (email) => {
  const school = await School.findOne({ email: email });
  if (!school) {
    throw new ApiError(httpStatus.NOT_FOUND, 'school not found');
  }
  return school;
};

/**
 * Update school by id
 * @param {ObjectId} schoolId
 * @param {Object} updateBody
 * @returns {Promise<School>}
 */
const updateSchoolById = async (schoolId, updateBody) => {
  const school = await getSchoolById(schoolId);
  if (!school) {
    throw new ApiError(httpStatus.NOT_FOUND, 'School not found');
  }
  Object.assign(school, updateBody);
  await school.save();
  return school;
};

/**
 * Delete school by id
 * @param {ObjectId} schoolId
 * @returns {Promise<School>}
 */
const deleteSchoolById = async (schoolId) => {
  const school = await getSchoolById(schoolId);
  if (!school) {
    throw new ApiError(httpStatus.NOT_FOUND, 'School not found');
  }
  await school.remove();
  return school;
};

/**
 * Count total products
 * @returns {Promise<Number>}
 */
 const totalSchools = async () => await School.estimatedDocumentCount();


const getSchoolStatus = async () => {
const {pending, activated, deactivated} = config.schoolStatus;
const pendingCount = await School.countDocuments({status: pending});
const activatedCount = await School.countDocuments({status: activated});
const deActivatedCount = await School.countDocuments({status: deactivated});
return {pendingCount: pendingCount,activatedCount: activatedCount,deActivatedCount: deActivatedCount};
};

const validateScoreSave  = async (schoolId) => {
    const school = await getSchoolById(schoolId);
    if (!school) {
      throw new ApiError(httpStatus.NOT_FOUND, 'School not found');
    }
    if (!school.saveScore) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Score save not authorized');
    }
    return school;
};

module.exports = {
  createSchool,
  querySchools,
  getSchoolById,
  getSchoolByEmail,
  updateSchoolById,
  deleteSchoolById,
  totalSchools,
  getSchoolStatus,
  getPublicSchools,
  validateScoreSave
};

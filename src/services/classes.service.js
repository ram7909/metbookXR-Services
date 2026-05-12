const httpStatus = require('http-status');
const { User, Classes } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * Create a classroom
 * @param {Object} classBody
 * @returns {Promise<School>}
 */
const createClassRoom = async (classBody) => Classes.create(classBody);

/**
 * Query for classRooms
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const queryClassRooms = async (filter, options) => {
  const classes = await Classes.paginate(filter, options);
  return classes;
};



/**
 * Get class by id
 * @param {ObjectId} id
 * @returns {Promise<Classes>}
 */
const getClassRoomById = async (id) => {
  return Classes.findById(id);
};


/**
 * Update class by id
 * @param {ObjectId} classId
 * @param {Object} updateBody
 * @returns {Promise<Classes>}
 */
const updateClassRoomById = async (classId, updateBody) => {
  const classItem = await getClassRoomById(classId);
  if (!classItem) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Classroom  not found');
  }
  Object.assign(classItem, updateBody);
  await classItem.save();
  return classItem;
};

/**
 * Delete class by id
 * @param {ObjectId} classId
 * @returns {Promise<Classed>}
 */
const deleteClassRoomById = async (classId) => {
  const classItem = await getClassRoomById(classId);
  if (!classItem) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Classroom not found');
  }
  await classItem.remove();
  return classItem;
};


/**
 * Get content by body
 * @param {object} body
 * @returns {Promise<Classes>}
 */
const findClassByGrade = async (body) => {

  return Classes.findOne(body);
};

const getAllClassFolder = async () => {
  const classes = await Classes.find({},{});
  return classes;
};

module.exports = {
  createClassRoom,
  queryClassRooms,
  getClassRoomById,
  updateClassRoomById,
  deleteClassRoomById,
  findClassByGrade,
  getAllClassFolder
};

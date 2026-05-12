const httpStatus = require('http-status');
const { User, Student } = require('../models');
const ApiError = require('../utils/ApiError');
const {SCHOOL_CLASS_LIST} = require('./../config/const');
/**
 * Create a student
 * @param {Object} studentBody
 * @returns {Promise<Student>}
 */
const createStudent = async (studentBody) => {
  if(!SCHOOL_CLASS_LIST.includes(studentBody.class)){
    throw new ApiError(httpStatus.UNAUTHORIZED, `class ${req.body.class} doesnot exist`);
  }
  if (await Student.isUsernameTaken(studentBody.username, studentBody.schoolId)) {
      throw new ApiError(httpStatus.UNAUTHORIZED, 'Username already exist!!!');
  }
 
  const { roll: roll, class: classes , section: section, schoolId: schoolId } = studentBody;
    // query documents based on  condition
  let query={};
  query.roll = roll;
  query.class = classes;
  query.section = section;
  query.schoolId = schoolId;
  const student = await queryStudents(query, {});
  if (student.totalResults) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Student with roll number '+ roll + ' already exists in  class '+ classes + ', section '+ section);
  }
  return Student.create(studentBody);
}

/**
 * Query for students
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const queryStudents = async (filter, options) => {
  const students = await Student.paginate(filter, options);
  return students;
};


/**
 * Get student by id
 * @param {ObjectId} id
 * @returns {Promise<Student>}
 */
const getStudentById = async (id) => {
  return Student.findById(id);
};


/**
 * Update student by id
 * @param {ObjectId} studentId
 * @param {Object} updateBody
 * @returns {Promise<Student>}
 */
const updateStudentById = async (studentId, updateBody) => {
  const student = await getStudentById(studentId);
  if (!student) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Student not found');
  }
  Object.assign(student, updateBody);
  await student.save();
  return student;
};

/**
 * Delete student by id
 * @param {ObjectId} studentId
 * @returns {Promise<Student>}
 */
const deleteStudentById = async (studentId) => {
  const student = await getStudentById(studentId);
  if (!student) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Student not found');
  }
  await student.remove();
  return student;
};



const totalStudents = async (schoolId) => await Student.countDocuments({schoolId: schoolId});

const totalClasses = async (schoolId) => {
  const items = await Student.distinct('class', {schoolId: schoolId});
  return items.length;
};


module.exports = {
  createStudent,
  queryStudents,
  getStudentById,
  updateStudentById,
  deleteStudentById,
  totalStudents,
  totalClasses
};

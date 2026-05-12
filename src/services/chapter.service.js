const httpStatus = require('http-status');
const {Chapter } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * Create a chapter
 * @param {Object} chapterBody
 * @returns {Promise<Chapter>}
 */
const createChapter = async (chapterBody) => Chapter.create(chapterBody);

/**
 * Query for chapters
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const queryChapters = async (filter, options) => {
  const chapters = await Chapter.paginate(filter, options);
  return chapters;
};


/**
 * Get chapter by id
 * @param {ObjectId} id
 * @returns {Promise<Chapter>}
 */
const getChapterById = async (id) => {
  return Chapter.findById(id);
};


/**
 * Update chapter by id
 * @param {ObjectId} chapterId
 * @param {Object} updateBody
 * @returns {Promise<Chapter>}
 */
const updateChapterById = async (chapterId, updateBody) => {
  const chapter = await getChapterById(chapterId);
  if (!chapter) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Chapter not found');
  }
  Object.assign(chapter, updateBody);
  await chapter.save();
  return chapter;
};

/**
 * Delete chapter by id
 * @param {ObjectId} chapterId
 * @returns {Promise<Chapter>}
 */
const deleteChapterById = async (chapterId) => {
  const chapter = await getChapterById(chapterId);
  if (!chapter) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Chapter not found');
  }
  await chapter.remove();
  return chapter;
};

/**
 * Get content by body
 * @param {object} body
 * @returns {Promise<Chapter>}
 */
const findChapterByProperties = async (body) => {

  return Chapter.findOne(body);
};


const getAllChapterFolder = async (obj) => {
  const chapter = await Chapter.find(obj,{});
  return chapter;
};

const deleteManyChapters= async (obj) => {
  try {
   return Chapter.deleteMany(obj);
 } catch (e) {
    throw new ApiError(httpStatus.NOT_FOUND, e.message);
 }
}

module.exports = {
  createChapter,
  queryChapters,
  getChapterById,
  updateChapterById,
  deleteChapterById,
  findChapterByProperties,
  getAllChapterFolder,
  deleteManyChapters
};

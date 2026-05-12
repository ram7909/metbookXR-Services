const httpStatus = require('http-status');
const { Module } = require('../models');
const ApiError = require('../utils/ApiError');
/**
 * Create a module
 * @param {Object} moduleBody
 * @returns {Promise<Module>}
 */
const createModule = async (moduleBody) => Module.create(moduleBody);

/**
 * Query for modules
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const queryModules = async (filter, options) => {
  const modules = await Module.paginate(filter, options);
  return modules;
};

/**
 * Get module by id
 * @param {ObjectId} id
 * @returns {Promise<Module>}
 */
const getModuleById = async (id) => {
  return Module.findById(id);
};

/**
 * Update module by id
 * @param {ObjectId} moduleId
 * @param {Object} updateBody
 * @returns {Promise<Module>}
 */
const updateModuleById = async (moduleId, updateBody) => {
  const moduleObj = await getModuleById(moduleId);
  if (!moduleObj) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Module not found');
  }
  Object.assign(moduleObj, updateBody);
  await moduleObj.save();
  return moduleObj;
};

/**
 * Delete module by id
 * @param {ObjectId} moduleId
 * @returns {Promise<Module>}
 */
const deleteModuleById = async (moduleId) => {
  const moduleObj = await getModuleById(moduleId);
  if (!moduleObj) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Module not found');
  }
  await moduleObj.remove();
  return moduleObj;
};

/**
 * Get content by body
 * @param {object} body
 * @returns {Promise<Module>}
 */
const findModuleByProperties = async (body) => {
  return Module.findOne(body);
};

const getAllModuleFolder = async (obj) => {
  const module = await Module.find(obj, {});
  return module;
};

// const addOrUpdateModule = async (contentBody) => {
//     const obj = {
//       classId: contentBody.classId,
//       subjectId: contentBody.subjectId,
//       chapterId: contentBody.chapterId,
//       moduleName: contentBody.moduleName
//     }
//     const moduleContent = await findModuleByProperties(obj);
//     let content;
//     if(moduleContent) {
//       let updateBody =  {
//         bundleId: contentBody.bundleId,
//         apkName: contentBody.apkName,
//         apkfile: contentBody.apkfile,
//         uploadVersion: moduleContent.uploadVersion + 1
//       };
//       content = await updateModuleById(moduleContent._id,updateBody);
//     }else{
//       contentBody.uploadVersion =  1;
//       content = await Module.create(contentBody);
//     }
//    return content;
//   }

const deleteManyModules = async (obj) => {
  try {
    return Module.deleteMany(obj);
  } catch (e) {
    throw new ApiError(httpStatus.NOT_FOUND, e.message);
  }
};

const getGradesTotalApkSize = async () => {
  const items = await Module.aggregate([
    {
      $lookup: {
        from: 'classes',
        localField: 'classId',
        foreignField: '_id',
        as: 'classInfo',
      },
    },
    {
      $set: {
        className: {
          $arrayElemAt: ['$classInfo.name', 0],
        },
      },
    },
    {
      $group: {
        _id: '$classId',
        name: { $first: '$className' },
        totalApkSize: { $sum: '$apkSize' },
      },
    },
  ]);
  return items;
};

module.exports = {
  createModule,
  queryModules,
  getModuleById,
  updateModuleById,
  deleteModuleById,
  findModuleByProperties,
  getAllModuleFolder,
  // addOrUpdateModule,
  deleteManyModules,
  getGradesTotalApkSize,
};

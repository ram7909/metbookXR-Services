const httpStatus = require('http-status');
const { Software } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * Create a software
 * @param {Object} softwareBody
 * @returns {Promise<Software>}
 */
const createSoftware = async (softwareBody) => Software.create(softwareBody);

/**
 * Query for softwares
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const querySoftwares = async (filter, options) => {
    const softwares = await Software.paginate(filter, options);
    return softwares;
};


/**
 * Get software by id
 * @param {ObjectId} id
 * @returns {Promise<Software>}
 */
const getSoftwareById = async (id) => {
    return Software.findById(id);
};


/**
 * Update software by id
 * @param {ObjectId} softwareId
 * @param {Object} updateBody
 * @returns {Promise<Software>}
 */
const updateSoftwareById = async (softwareId, updateBody) => {
    const software = await getSoftwareById(softwareId);
    if (!software) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Software not found');
    }
    Object.assign(software, updateBody);
    await software.save();
    return software;
};

/**
 * Delete software by id
 * @param {ObjectId} softwareId
 * @returns {Promise<Software>}
 */
const deleteSoftwareById = async (softwareId) => {
    const software = await getSoftwareById(softwareId);
    if (!software) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Software not found');
    }
    await software.remove();
    return software;
};

/**
 * Get content by body
 * @param {object} body
 * @returns {Promise<Software>}
 */
const findSoftwareByProperties = async (body) => {
    return Software.findOne(body);
};

const getAllSoftwareInfos = async () => {
    return Software.find({}, {});
};

module.exports = {
    createSoftware,
    querySoftwares,
    getSoftwareById,
    updateSoftwareById,
    deleteSoftwareById,
    findSoftwareByProperties,
    getAllSoftwareInfos
};

const httpStatus = require('http-status');
const {Score } = require('../models');
const ApiError = require('../utils/ApiError');
const mongoose = require('mongoose');
const ObjectId = mongoose.Types.ObjectId;
/**
 * Create a score
 * @param {Object} scoreBody
 * @returns {Promise<Score>}
 */
const createScore = async (scoreBody) => Score.create(scoreBody);

/**
 * Query for scores
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const queryScores = async (filter, options) => {
  // const scores = await Score.paginate(filter, options);
  // return scores;

  if (!options.page) {
    options.page = 1;
  }
  if (!options.limit) {
    options.limit = 10;
  }

  let sort = {};
  if (options.sortBy) {
    options.sortBy.split(',').forEach((sortOption) => {
      const [key, order] = sortOption.split(':');
      sort[key] = (order === 'desc') ? -1 : 1;
    });

  } else {
    sort = { createdAt: -1 };
  }

  let matchCondition = {};
  const filterkeys = Object.keys(filter);
  let matchArray = [];
  // iterate over object
  if (filterkeys.length > 0) {
    filterkeys.forEach((key, index) => {
      let value = filter[key];
      if (key == 'name') {
        //value = `/${filter[key]}/`;
        const nameKey = "$studentInfo.name";
        // matchArray.push({[nameKey]: { $regex: value, $options: 'i' }})
        matchArray.push({ $expr: { $regexMatch: { input: `${nameKey}`, regex: new RegExp(value), options: "i" } } });
      }
      else if (key == 'schoolId') {
        matchArray.push({ [key]: ObjectId(value) })
      }else if (key == 'dateFrom' ) {
        matchArray.push({ createdAt:  { $gte: new Date(value) } })
      }else if (key == 'dateTo' ) {
        matchArray.push({ createdAt:  { $lte: new Date(value) } })
      }
       else {
        matchArray.push({ [key]: value })
      }

    });
    if (matchArray.length > 1) {
      matchCondition = { "$and": matchArray };
    } else {
      matchCondition = matchArray[0];
    }
  }
  // Define the aggregation pipeline
  const pipeline = [
    // Populate the name field from the students model
    { $lookup: { from: 'students', localField: 'studentId', foreignField: '_id', as: 'studentInfo' } },
    // Unwind the name array to get a single object
    { $unwind: '$studentInfo' },
    // Filter by the name field that starts with 'ma'
    { $match: matchCondition },
    // Sort by the name field
    { $sort: sort },
    // Project only the fields you need
    //{ $project: { _id: 0, name: '$studentInfo.name'}}
    { $project: { _id: 0, name: '$studentInfo.name', roll: '$studentInfo.roll', score: 1, totalScore: 1, chapterName: 1, topicName: 1, subjectName: 1, className: 1, studentId: 1, schoolId: 1, qa: 1 } },
    {
      $facet: {
        paginatedResults: [{ $skip: (options.page - 1) * options.limit }, { $limit: options.limit }],
        totalCount: [
          {
            $count: 'count'
          }
        ]
      }
    }
  ];

  // Execute the aggregation with pagination
  return Score.aggregate(pipeline)
    //.skip((options.page - 1) * options.limit) // Skip the documents before the current page
    //.limit(options.limit) // Limit the number of documents per page
    .then((result) => {
      // Handle the result
      console.log(result);
      //return result;
      // Return the final result with pagination information
      //return Score.aggregate(pipeline).skip((options.page - 1) * options.limit).limit(options.limit).then((result1) => {
      const totalResults = result[0].totalCount.length > 0 ? result[0].totalCount[0].count : 0;
      const totalPages = Math.ceil(totalResults / options.limit);
      return {
        results: result[0].paginatedResults,
        page: options.page,
        limit: options.limit,
        totalPages: totalPages,
        totalResults: totalResults
      };
      //});

    })
    .catch((error) => {
      // Handle the error
      console.error(error);
      return {
        results: [],
        page: options.page,
        limit: options.limit,
        totalResults: 0
      };
    });
};


/**
 * Get score by id
 * @param {ObjectId} id
 * @returns {Promise<Score>}
 */
const getScoreById = async (id) => {
  return Score.findById(id);
};


/**
 * Update score by id
 * @param {ObjectId} scoreId
 * @param {Object} updateBody
 * @returns {Promise<Score>}
 */
const updateScoreById = async (scoreId, updateBody) => {
  const score = await getScoreById(scoreId);
  if (!score) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Score not found');
  }
  Object.assign(score, updateBody);
  await score.save();
  return score;
};

/**
 * Delete score by id
 * @param {ObjectId} scoreId
 * @returns {Promise<Score>}
 */
const deleteScoreById = async (scoreId) => {
  const score = await getScoreById(scoreId);
  if (!score) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Score not found');
  }
  await score.remove();
  return score;
};

//totalScore
const totalScoreRequests = async (schoolId) => await  Score.countDocuments({schoolId: schoolId});


const insertScores = async (scores, studentId,schoolId, className) => {
  await Score.insertMany(scores.map((score) => ({ ...score, studentId: studentId, schoolId:  schoolId,className: className})));
};


module.exports = {
  createScore,
  queryScores,
  getScoreById,
  updateScoreById,
  deleteScoreById,
  totalScoreRequests,
  insertScores
};

const httpStatus = require('http-status');
const {Plan } = require('../models');
const ApiError = require('../utils/ApiError');
const mongoose = require('mongoose');
const ObjectId = mongoose.Types.ObjectId;
/**
 * Create a plan
 * @param {Object} planBody
 * @returns {Promise<School>}
 */
const createPlan = async (planBody) => Plan.create(planBody);

/**
 * Query for plan
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const queryPlans = async (filter, options) => {
  const plan = await Plan.paginate(filter, options);
  return plan;
};



/**
 * Get plan by id
 * @param {ObjectId} id
 * @returns {Promise<Plan>}
 */
const getPlanById = async (id) => {
  return Plan.findById(id);
};


/**
 * Update plan by id
 * @param {ObjectId} planId
 * @param {Object} updateBody
 * @returns {Promise<Plan>}
 */
const updatePlanById = async (planId, updateBody) => {
  const planItem = await getPlanById(planId);
  if (!planItem) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Plan  not found');
  }
  Object.assign(planItem, updateBody);
  await planItem.save();
  return planItem;
};

/**
 * Delete plan by id
 * @param {ObjectId} planId
 * @returns {Promise<Plan>}
 */
const deletePlanById = async (planId) => {
  const planItem = await getPlanById(planId);
  if (!planItem) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Plan not found');
  }
  await planItem.remove();
  return planItem;
};

/**
 * Get content by body
 * @param {object} body
 * @returns {Promise<Plan>}
 */
const findPlanByProperties = async (body) => {

  return Plan.findOne(body);
};

const getAllActivatedPlans = async() => {
  const plans = await Plan.find({status: 'activated'},{});
  return plans;
}

const getAllPlans = async() => {
  const plans = await Plan.find({},{});
  return plans;
}

//This method gives plan list excluding subscription order in pending status
// const getAvailablePlansForSchool = async (obj) => {
//   const schoolId = obj.schoolId;


//   const plans = await Plan.aggregate([
//     {
//       $lookup: {
//         from: "subscriptions",
//         //let: {"pid": {$toObjectId: "$planId"}},
//        // "let": { "id": { $toString: "$_id" } },
//         pipeline: [
//           {
//             $match: { $expr:
//               { $and:
//                   [
//                   // { $eq: [
//                   //   "_id", "$pid"
//                   // ]},
//                   {"planId": "_id"},
//                   {"schoolId": ObjectId(schoolId)}
//                   ]
//               }
//               }
//             // "$match": {$and: [{"$expr":{ $eq: ["_id", "$pid"]}},{
//             //   "schoolId": ObjectId(schoolId)
//             // }]}
//             // "$match": {$and: [{"$expr":{ $eq: ["$$id", "planId"]}},{
//             //   "schoolId": ObjectId(schoolId)
//             // }]}
//             //"$match": {"schoolId": ObjectId(schoolId)}
//           }
//         ],
//        // "localField": "$$id",
//        // "foreignField": "planId",
//         as: "trans"
//       }
//     },
//     {
//       $project:{
//         containPlan: {
//           $gt:[{$size: "$trans"},0]
//         }
//       }
//     },
//     {
//       $match: { containPlan : false
//         // "trans.planId": {
//         //   "$exists": false
//         // }
//       }
//     },
//     {
//       $lookup: {
//         from: "classes",
//         localField: "classId",
//         foreignField: "_id",
//         as: "className"
//       }
//     },
//     {
//       $set: {
//         className: {
//           $arrayElemAt: [
//             "$className.name",
//             0
//           ]
//         }
//       }
//     },
//     {
//       $lookup: {
//         from: "subscriptionrequests",
//         pipeline: [
//           {
//             $match: {
//               $and: [
//                 {
//                   "schoolId": ObjectId(schoolId)
//                 },
//                 {
//                   "status": "pending"
//                 }
//               ]
//             }
//           }
//         ],
//         "as": "subscriptionRequest"
//       }
//     },
//     {
//       $set: {
//         orderListed: {
//           $arrayElemAt: [
//             "$subscriptionRequest.orderList",
//             0
//           ]
//         }
//       }
//     },
//     {
//       "$match": {
//         "$expr": {
//           "$eq": [
//             {
//               "$size": { "$ifNull": [{"$filter": {
//                 "input": "$orderListed",
//                 "cond": {
//                   "$eq": [
//                     "$$this.planId",
//                     "$_id"
//                   ]
//                 }
//               }},[]]                
//               }
//             },
//             0
//           ]
//         }
//       }
//     },
//     {
//       $project: {
//         planName: 1,
//         className: 1,
//         classId: 1,
//         monthlyprice: 1,
//         trans: 1
//       }
//     }
//   ]).exec();
  

  
//   return plans;
// }

//This method gives plan list not excluding subscription order in pending status
// const getUnSubscribePlansForSchool = async (obj) => {
//   // const subscriptions = await Subscription.find({},{});
//   // return subscriptions;
//   //const subscription = 
//   const schoolId = obj.schoolId;
//   const plans = await Plan.aggregate([
//     {
//       "$lookup": {
//         "from": "subscription",
//         "pipeline": [
//           {
//             "$match": {
//               "schoolId": ObjectId(schoolId)
//             }
//           }
//         ],
//         "localField": "_id",
//         "foreignField": "planId",
//         "as": "trans"
//       }
//     },
//     {
//       "$match": {
//         "trans.planId": {
//           "$exists": false
//         }
//       }
//     },
//     {
//       $lookup: {
//         from: "class",
//         localField: "classId",
//         foreignField: "_id",
//         as: "className"
//       }
//     },
//     {
//       $set: {
//         className: {
//           $arrayElemAt: [
//             "$className.name",
//             0
//           ]
//         }
//       }
//     },
//     {
//       $project: {
//         planName: 1,
//         className: 1,
//         classId: 1,
//         trans: 1
//       }
//     }
//   ])
  
//   return {"planItems":plans};
// }

module.exports = {
  createPlan,
  queryPlans,
  getPlanById,
  updatePlanById,
  deletePlanById,
  findPlanByProperties,
  getAllPlans,
  getAllActivatedPlans,
  //getAvailablePlansForSchool
};

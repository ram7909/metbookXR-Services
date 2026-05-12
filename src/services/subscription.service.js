const httpStatus = require('http-status');
const { Subscription, SubscriptionRequest, PaymentHistory } = require('../models');
const ApiError = require('../utils/ApiError');
const moment = require('moment');
const mongoose = require('mongoose');
const ObjectId = mongoose.Types.ObjectId;
/**
 * Create a subscription
 * @param {Object} subscriptionBody
 * @returns {Promise<Subscription>}
 */
const createSubscription = async (subscriptionBody, session) => {
  if (session) {
    return Subscription.create([subscriptionBody], { session })
  } else {
    return Subscription.create(subscriptionBody);
  }
};

/**
 * Query for subscription
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const querySubscriptions = async (filter, options) => {
  const subscription = await Subscription.paginate(filter, options);
  return subscription;
};



/**
 * Get subscription by id
 * @param {ObjectId} id
 * @returns {Promise<Subscription>}
 */
const getSubscriptionById = async (id) => {
  return Subscription.findById(id);
};


/**
 * Update subscription by id
 * @param {ObjectId} subscriptionId
 * @param {Object} updateBody
 * @returns {Promise<Subscription>}
 */
const updateSubscriptionById = async (subscriptionId, updateBody) => {
  const subscriptionItem = await getSubscriptionById(subscriptionId);
  if (!subscriptionItem) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Subscription  not found');
  }
  if(updateBody['year']){
    const date = new Date(subscriptionItem.expirationOn);
    const expirationOn = moment(date).add(updateBody['year'], 'years').endOf('day');
    updateBody['expirationOn'] = expirationOn;
  }
  Object.assign(subscriptionItem, updateBody);
  await subscriptionItem.save();
  return subscriptionItem;
};

/**
 * Delete subscription by id
 * @param {ObjectId} subscriptionId
 * @returns {Promise<Subscription>}
 */
const deleteSubscriptionById = async (subscriptionId) => {
  const subscriptionItem = await getSubscriptionById(subscriptionId);
  if (!subscriptionItem) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Subscription not found');
  }
  await subscriptionItem.remove();
  return subscriptionItem;
};

/**
 * Get content by body
 * @param {object} body
 * @returns {Promise<Subscription>}
 */
const findSubscriptionByProperties = async (body) => {

  return Subscription.findOne(body);
};


const createOrUpdateSubscriptionInBulk = async (orderList, purchaseId, session) => {
  //TODP: Try using session
  for (let i = 0; i < orderList.length; i++) {
    const order = orderList[i];
    const checkSubscription = session ? await Subscription.findOne(
      {
        schoolId: order.schoolId,
        classId: order.classId,
        planId: order.planId
      },null,
      { session }
    ) :
    await Subscription.findOne(
      {
        schoolId: order.schoolId,
        classId: order.classId,
        planId: order.planId
      }
    )
    if (checkSubscription) {
      const date = new Date(checkSubscription.expirationOn);
      const expirationOn = moment(date).add(order.year, 'years').endOf('day');
      const updateBody = {
        year: order.year,
        status: 'activated',
        purchaseId: purchaseId,
        expirationOn: expirationOn
      }
      Object.assign(checkSubscription, updateBody);
      session ? await checkSubscription.save({ session }) : await checkSubscription.save();
    } else {
      const expirationOn = moment().add(order.year, 'years').endOf('day');
      const createBody = {
        schoolId: order.schoolId,
        classId: order.classId,
        planId: order.planId,
        year: order.year,
        status: 'activated',
        purchaseId: purchaseId,
        expirationOn: expirationOn
      }
      await createSubscription(createBody, session)
    }
  }
}


const getAllSubscriptions = async (obj) => {
  const schoolId = obj.schoolId;
  const subscriptions = await Subscription.aggregate([
    {
      $match: {
        schoolId: ObjectId(schoolId)
      }
    },
    {
      $lookup: {
        from: "classes",
        localField: "classId",
        foreignField: "_id",
        as: "className"
      }
    },
    {
      $set: {
        className: {
          $arrayElemAt: [
            "$className.name",
            0
          ]
        }
      }
    },
    {
      $lookup: {
        from: "plans",
        localField: "planId",
        foreignField: "_id",
        as: "planName"
      }
    },
    {
      $set: {
        planName: {
          $arrayElemAt: [
            "$planName.planname",
            0
          ]
        },
        planStatus: {
          $arrayElemAt: [
            "$planName.status",
            0
          ]
        }
      }
    },
    {
      $project: {
        year: 1,
        planId: 1,
        planName: 1,
        planStatus: 1,
        classId: 1,
        className: 1,
        expirationOn: 1,
        status: 1
      }
    }
  ]).exec();
  return subscriptions;
}


const getDeviceSubscriptions = async (obj) => {
  const schoolId = obj.schoolId;
  const currentDate = moment();
  const subscriptions = await Subscription.find({schoolId: schoolId, status: 'activated', expirationOn: {$gte: currentDate}});
  return subscriptions;
};

//Operation for Subscription Request Table
/**
 * Create a subscriptionRequest
 * @param {Object} subscriptionRequestBody
 * @returns {Promise<SubscriptionRequest>}
 */
const createSubscriptionRequest = async (subscriptionRequestBody) => SubscriptionRequest.create(subscriptionRequestBody);

/**
 * Get subscriptionRequest by id
 * @param {ObjectId} id
 * @returns {Promise<SubscriptionRequest>}
 */
const getSubscriptionRequestById = async (id) => {
  return SubscriptionRequest.findById(id);
};


/**
 * Update subscriptionRequest by id
 * @param {ObjectId} subscriptionId
 * @param {Object} updateBody
 * @returns {Promise<SubscriptionRequest>}
 */
const updateSubscriptionRequestById = async (subscriptionRequestId, updateBody, session) => {
  const subscriptionRequestItem = await getSubscriptionRequestById(subscriptionRequestId);
  if (!subscriptionRequestItem) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Subscription Order not found');
  }
  Object.assign(subscriptionRequestItem, updateBody);
  if (session) {
    await subscriptionRequestItem.save({ session });
  } else {
    await subscriptionRequestItem.save();
  }
  return subscriptionRequestItem;
};

const getAllPendingOrderssByschool = async (schoolId) => {
  const subscriptionRequests = await SubscriptionRequest.find({status: 'pending', schoolId: schoolId},{});
  return subscriptionRequests;
};

const getAllSubscriptionOrder = async (obj) => {
  const filterObj = {};
  if(obj){
    if(obj.status) {
      filterObj['status'] = obj.status;
    }
    if(obj.schoolId) {
      filterObj['schoolId'] = obj.schoolId;
    }
  }
  const subscriptionRequests = await SubscriptionRequest.find(filterObj,{});
  return subscriptionRequests;
};

/**
 * Query for subscriptionorders
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const querySubscriptionOrders = async (filter, options) => {
  const subscriptionRequests = await SubscriptionRequest.paginate(filter, options);
  return subscriptionRequests;
};

//operation for payment history table
/**
 * Create a PaymentHistory
 * @param {Object} paymentHistoryBody
 * @returns {Promise<PaymentHistory>}
 */
const createPaymentHistory = async (paymentHistoryBody, session) => {
  if (session) {
    return PaymentHistory.create([paymentHistoryBody], { session })
  } else {
    return PaymentHistory.create(paymentHistoryBody)
  }
};

/**
 * Query for paymenthistory
 * @param {Object} filter - Mongo filter
 * @param {Object} options - Query options
 * @param {string} [options.sortBy] - Sort option in the format: sortField:(desc|asc)
 * @param {number} [options.limit] - Maximum number of results per page (default = 10)
 * @param {number} [options.page] - Current page (default = 1)
 * @returns {Promise<QueryResult>}
 */
const queryPaymentHistorys = async (filter, options) => {
  const paymentHistory = await PaymentHistory.paginate(filter, options);
  return paymentHistory;
};

const paymentHistoryForSchools = async(req) => {
  const currentDate = new Date();
  const queryDate = isValidDate(new Date(req.query.year))  ? new Date(req.query.year) :  currentDate;
  if(queryDate.getFullYear() >= 2023 && queryDate.getFullYear()<=currentDate.getFullYear()){
    const items =  await PaymentHistory.find({createdAt : { $gte: moment(queryDate).startOf('year').startOf('month').toDate(), 
    $lt: moment(queryDate).endOf('year').endOf('month').toDate()}},{paymentDate: "$createdAt"}).populate([{
      path: "subscriptionRequestId",
      select: "grandtotal -_id"
      }, {path: "schoolId",
      select: "name -_id"
      }]); 
    return items;
  }else {
    return [];
  }

  }

  function isValidDate(d) {
    return d instanceof Date && !isNaN(d);
  }

module.exports = {
  createSubscription,
  querySubscriptions,
  getSubscriptionById,
  updateSubscriptionById,
  deleteSubscriptionById,
  findSubscriptionByProperties,
  getAllSubscriptions,
  createSubscriptionRequest,
  querySubscriptionOrders,
  getSubscriptionRequestById,
  updateSubscriptionRequestById,
  getAllPendingOrderssByschool,
  getAllSubscriptionOrder,
  createOrUpdateSubscriptionInBulk,
  createPaymentHistory,
  queryPaymentHistorys,
  getDeviceSubscriptions,
  paymentHistoryForSchools
};

const httpStatus = require('http-status');
const pick = require('../utils/pick');
const catchAsync = require('../utils/catchAsync');
const ApiError = require('../utils/ApiError');
const { subscriptionService, planService, classesService, emailService, schoolService, accountService } = require('../services');
const ObjectID = require('mongodb').ObjectID;
const config = require('../config/config');
const mongoose = require('mongoose');
const moment = require('moment');
const ORDER_STATUS = {
  PENDING: 'pending',
  VERIFIED: 'verified',
  CANCELED: 'canceled'
}

const SUBSCRIPTION_FILTER = {
  EXPIRED: 'expired',
  EXPIRED_IN_WEEK:'weekexpiring',
  EXPIRED_IN_MONTH:'monthexpiring',
  SHOWALL: 'showall'
}

const PLAN_STATUS = {
  ACTIVATED: 'activated',
  DEACTIVATED: 'deactivated'
}

const SUBSCRIPTION_STATUS = {
  ACTIVATED: 'activated',
  DEACTIVATED: 'deactivated',
  EXPIRED: 'expired'
}

//https://stackoverflow.com/questions/49867541/bulk-update-array-of-matching-sub-document-in-mongodb
const newSubscription = catchAsync(async (req, res) => {
  // const obj = {
  //   classId: req.body.classId
  // }
  // let subscriptionObj = await subscriptionService.findSubscriptionByProperties(obj);
  // if(subscriptionObj){
  //   throw new ApiError(httpStatus.NOT_FOUND, `Subscription already exists for class`);
  // }else{
  //   const subscription = await subscriptionService.createSubscription(req.body);
  //   res.status(httpStatus.CREATED).send({ subscription });
  // }

});

const generatePurchaseKey = () => {
  const currentDate = new Date();
  const rand = Math.floor(Math.random() * 9999)
  const randomNum = ('0' + rand).slice(-3);
  const timeInMill = ''+ currentDate.getTime()
  const rearrangedString = randomNum[2] +randomNum[1] + ''+ timeInMill.slice(-9) + randomNum[0] + ''+ timeInMill.slice(0,4); 
   return rearrangedString;
}



const newSubscriptionRequest = catchAsync(async (req, res) => {
  const MONTHS_IN_YEAR = 12;
  const orderList = req.body.orderList;
  if(orderList.length < 1){
    throw new ApiError(httpStatus.NOT_FOUND, `subscription order list is empty`);
  }
  const subscriptionRequestObj = {
    orderList: []
  };
  let totalAmount = 0;
  const userEmail = req.user.email;
  if(!req.user.schoolId){
    const school = await schoolService.getSchoolByEmail(userEmail);
    subscriptionRequestObj['schoolId'] = school.id;
  }else{
    subscriptionRequestObj['schoolId'] = req.user.schoolId;
  }
  subscriptionRequestObj['email'] = userEmail;
  const GST_RATE = await accountService.getTaxRate() || Number(config.gst);
  const accountInfo = await accountService.getAccount() || {name: config.accountName,number: config.accountNumber};
  for (let i = 0; i < orderList.length; i++) {
    const order = orderList[i];
    const obj = {
      classId: order.classId,
      planId: order.planId,
      schoolId:  subscriptionRequestObj.schoolId,
      year: order.year,
    }
    let classObj = await classesService.getClassRoomById(obj.classId);
    if (!classObj) {
      throw new ApiError(httpStatus.NOT_FOUND, `cannot find class for subscription`);
    }
    obj['gradeName'] = classObj.name;

    let planObj = await planService.getPlanById(obj.planId);
    if (!planObj) {
      throw new ApiError(httpStatus.NOT_FOUND, `cannot find plan for subscription`);
    }
    if (planObj && planObj.status == PLAN_STATUS.DEACTIVATED) {
      throw new ApiError(httpStatus.NOT_FOUND, `${planObj.planname} is currently not available`);
    }

    let subscriptionItem = await subscriptionService.findSubscriptionByProperties({ classId: order.classId,planId: order.planId, schoolId:  subscriptionRequestObj.schoolId});
    if(subscriptionItem && subscriptionItem.status == SUBSCRIPTION_STATUS.DEACTIVATED){
      throw new ApiError(httpStatus.NOT_FOUND, `subscription to ${planObj.planname} is deactivated. Please contact company representative`);
    }

    obj['planName'] = planObj.planname;
    const orderCost = Number(planObj.monthlyprice) * Number(order.year) * MONTHS_IN_YEAR;
    totalAmount += orderCost;
    obj['amount'] = orderCost;
    obj['detail'] = planObj.description || '';
    subscriptionRequestObj.orderList.push(obj);

  }
  const roundTotalAmount = Math.round((totalAmount + Number.EPSILON) * 100) / 100;
  subscriptionRequestObj.purchaseId = generatePurchaseKey();//new ObjectID();
  subscriptionRequestObj.totalAmount = roundTotalAmount;
  subscriptionRequestObj.gst = GST_RATE;
  const grandTotal = roundTotalAmount + (GST_RATE * roundTotalAmount)/100; 
  subscriptionRequestObj.grandtotal = Math.round((grandTotal + Number.EPSILON) * 100) / 100;
  //const schoolObj = await schoolService.getSchoolById(subscriptionRequestObj.schoolId);
  const subscriptionRequest = await subscriptionService.createSubscriptionRequest(subscriptionRequestObj);
  const subject = 'Your order has been placed!';
  let from = `${config.websiteName} <${config.email.from}>`
//   const html = `Dear user,<br/>
// Your order <b># ${subscriptionRequest.purchaseId} </b> has been placed successfully and we will activate it after payment is verified. Check the detail of your order below and pay it in Wallet/BankAccount  with your details in remarks including transcation id <b>${subscriptionRequest.purchaseId}</b>. After payment, please send us payment receipt through email or office address.
// If you did not request this order,please cancel it through website or contact our team.
// ${subscriptionRequestTemplate(subscriptionRequestObj,accountInfo)}`;
const html = subscriptionRequestTemplate1(subscriptionRequestObj,accountInfo);
  await emailService.sendHTMLEmail(userEmail, subject, html, from);
  res.status(httpStatus.CREATED).send({ subscriptionInfo: subscriptionRequest});

});

const verifySubscriptionRequest = catchAsync(async (req, res) => {
  const subsciptionRequestObj = await subscriptionService.getSubscriptionRequestById(req.body.id);
  if (subsciptionRequestObj.status == ORDER_STATUS.PENDING) {
    let errorMessage = '';
    const paymentHistoryObj = {
      subscriptionRequestId: subsciptionRequestObj.id,
      schoolId: subsciptionRequestObj.schoolId,
      email: subsciptionRequestObj.email
    }
    // if(req.body.remarks){
    //   paymentHistoryObj.remarks = req.body.remarks;
    // }
    const conn = mongoose.connection;
    const session = await conn.startSession();
    try {
      session.startTransaction();
      await subscriptionService.createPaymentHistory(paymentHistoryObj);
      await subscriptionService.updateSubscriptionRequestById(subsciptionRequestObj.id, { status: ORDER_STATUS.VERIFIED, remarks: req.body.remarks });
      await subscriptionService.createOrUpdateSubscriptionInBulk(subsciptionRequestObj.orderList, subsciptionRequestObj.purchaseId);
      const subject = 'Your order has been verified!';
      let from = `${config.websiteName} <${config.email.from}>`
      const userEmail = subsciptionRequestObj.email;
      const html = `Dear user,<br/>
      Your order <b># ${subsciptionRequestObj.purchaseId} </b> has been verified.
      If you have any inquiry regarding this order,please contact our team.`;
      await emailService.sendHTMLEmail(userEmail, subject, html, from);

      // await subscriptionService.createPaymentHistory(paymentHistoryObj,session);
      // await subscriptionService.updateSubscriptionRequestById(subsciptionRequestObj.id, {status: ORDER_STATUS.VERIFIED},session);
      // await subscriptionService.createOrUpdateSubscriptionInBulk(subsciptionRequestObj.orderList,subsciptionRequestObj.purchaseId,session);
      await session.commitTransaction();
    } catch (error) {
      await session.abortTransaction();
      errorMessage = error.message || 'subscription verification fail';

    }
    session.endSession();

    if (errorMessage) {
      throw new ApiError(httpStatus.NOT_FOUND, errorMessage);
    } else {
      res.status(httpStatus.CREATED).send({ result: 'success' });
    }

    //db.collection.find({$and:[{"planId":1},{"schoolId":3},{"classId":3}]}) 

  } else {
    throw new ApiError(httpStatus.NOT_FOUND, `Subscription order has ${subsciptionRequestObj.status} status`);
  }

});

const getActivatedSubscriptions = catchAsync(async (req, res) => {
  //if (!req.query.status) {
    //req.query.status = "activated";
  //}
  const currentDate = new Date();
  switch (req.query.filterBy) {
    case SUBSCRIPTION_FILTER.EXPIRED_IN_WEEK:
      req.query.expirationOn = { $gte: currentDate, $lte: moment(getFormattedDate(currentDate, 7)).endOf('day').toDate() };
      break;

    case SUBSCRIPTION_FILTER.EXPIRED_IN_MONTH:
      req.query.expirationOn = { $gte: currentDate, $lte: moment(getFormattedDate(currentDate, 30)).endOf('day').toDate() };
      break;
    case SUBSCRIPTION_FILTER.EXPIRED:
      req.query.expirationOn = { $lt: moment(currentDate).startOf('day').toDate() };
      break;
    default:
      break;
  }

  // if(req.query.expireGTEDate && req.query.expireLTEDate){
  //   req.query.expirationOn =  { $gte: new Date(req.query.expireGTEDate), $lte: moment(req.query.expireLTEDate).endOf('day').toDate() }
  // }else if(req.query.expireGTEDate){
  //   req.query.expirationOn =  { $gte: req.query.expireGTEDate}
  // }else if(req.query.expireLTEDate){
  //   req.query.expirationOn =  { $lte: moment(req.query.expireLTEDate).endOf('day').toDate()}
  // }
  const filter = pick(req.query, ['status', 'expirationOn','schoolId']);
  let options = pick(req.query, ['sortBy', 'limit', 'page']);
  options = {
    ...options,
    populate: 'schoolId.name,classId.name,planId.planname'
  };
  const result = await subscriptionService.querySubscriptions(filter, options);
  res.send(result);
});

const getFormattedDate = (currentDate,numberOfDaysToAdd) => {
          return addDays(currentDate,numberOfDaysToAdd);
}

const addDays = (theDate, days) => {
  return new Date(theDate.getTime() + days*24*60*60*1000);
}

const getAllSubscriptions = catchAsync(async (req, res) => {
  const planList = [];
  const subscribePlanIds = [];
  const classInfo = {};
  const obj = {};
  if(!req.user.schoolId){
    const school = await schoolService.getSchoolByEmail(req.user.email);
    obj['schoolId'] = school.id;
  }else{
    obj['schoolId'] = req.user.schoolId;
  }
  const subscriptions = await subscriptionService.getAllSubscriptions(obj);
  //const plans =   await planService.getAvailablePlansForSchool(req.query);
  for (let i = 0; i < subscriptions.length; i++) {
    const subscriptionItem = subscriptions[i];
    subscribePlanIds.push(subscriptionItem.planId.toString());
  }

  const subscriptionOrders = await subscriptionService.getAllPendingOrderssByschool(obj.schoolId);
  for (let i = 0; i < subscriptionOrders.length; i++) {
    const requestItem = subscriptionOrders[i];
    for (let j = 0; j < requestItem.orderList.length; j++) {
      const orderPlanId = requestItem.orderList[j].planId.toString();
      if (!subscribePlanIds.includes(orderPlanId)) {
        subscribePlanIds.push(orderPlanId);
      }
    }
  }

  const classList = await classesService.getAllClassFolder();
  for (let i = 0; i < classList.length; i++) {
    const classItem = classList[i];
    classInfo[classItem.id] = classItem.name;
  }
  const plans = await planService.getAllActivatedPlans();
  for (let i = 0; i < plans.length; i++) {
    const planItem = plans[i];
    if (!subscribePlanIds.includes(planItem.id)) {
      const planObj = {
        id: planItem.id,
        planname: planItem.planname,
        monthlyprice: planItem.monthlyprice,
        classId: planItem.classId,
        classname: classInfo[planItem.classId] || '',
        description: planItem.description
      };
      planList.push(planObj);
    }

  }
  res.send({ 'subscriptions': subscriptions, "plans": planList, "subscriptionOrders": subscriptionOrders });
});

const getAllSubscriptionOrder = catchAsync(async (req, res) => {
  const subscriptionOrders = await subscriptionService.getAllSubscriptionOrder({status: ORDER_STATUS.PENDING})
  res.send({subscriptionOrders});
})

const cancelSubscriptionOrder= catchAsync(async (req, res) => {
  const subscriptionRequestId = req.body.id;
  const subscriptionRequest = await subscriptionService.updateSubscriptionRequestById(subscriptionRequestId,{ status: ORDER_STATUS.CANCELED, cancelledBy: req.user.id, remarks: req.body.remarks });
  const subject = 'Your order has been canceled!';
  let from = `${config.websiteName} <${config.email.from}>`
  const userEmail = subscriptionRequest.email;
  const html = `Dear user,<br/>
Your order <b># ${subscriptionRequest.purchaseId} </b> has been cancelled.
If you did not cancel this order,please contact our team.`;
  await emailService.sendHTMLEmail(userEmail, subject, html, from);
  res.status(httpStatus.CREATED).send({ subscriptionRequest });
})

const viewAllPendingOrders= catchAsync(async (req, res) => {
  const filterObj = req.query;
  filterObj.status = ORDER_STATUS.PENDING;
  const filter = pick(filterObj, ['schoolId','email','status']);
  let options = pick(filterObj, ['sortBy', 'limit', 'page']);
  options = {
    ...options,
    populate: 'schoolId.name'
  }
  const result = await subscriptionService.querySubscriptionOrders(filter,options);
  res.send({result});
})

const getCancelledSubscriptionOrders = catchAsync(async (req, res) => {
  const filterObj = req.query;
  filterObj.status = ORDER_STATUS.CANCELED;
  const filter = pick(filterObj, ['schoolId','email','status']);
  let options = pick(filterObj, ['sortBy', 'limit', 'page']);
  options = {
    ...options,
    populate: 'schoolId.name'
  }
  const result = await subscriptionService.querySubscriptionOrders(filter,options);
  res.send({result});
})

const viewAllActivatedOrders= catchAsync(async (req, res) => {
  const filterObj = req.query;
  filterObj.status = ORDER_STATUS.VERIFIED;
  const filter = pick(filterObj, ['schoolId','email','status']);
  let options = pick(filterObj, ['sortBy', 'limit', 'page']);
  options = {
    ...options,
    populate: 'schoolId.name'
  }
  const result = await subscriptionService.querySubscriptionOrders(filter,options);
  res.send({result});
})

const viewPaymentHistory= catchAsync(async (req, res) => {
  const filter = pick(req.query, ['schoolId','email']);
  let options = pick(req.query, ['sortBy', 'limit', 'page']);
  options = {
    ...options,
   populate: ['schoolId',{path: 'subscriptionRequestId', model: 'SubscriptionRequest', select: 'orderList purchaseId totalAmount gst grandtotal remarks', populate: [{path: 'orderList.classId', model:'Classes', select: 'name'},{path: 'orderList.planId', model:'Plan', select: 'planname'}]}],
  };
  const result = await subscriptionService.queryPaymentHistorys(filter, options);
  res.send({result});
})

const isObjectEmpty = (objectName) => {
  return (
    objectName &&
    Object.keys(objectName).length === 0 &&
    objectName.constructor === Object
  );
};

const editSubscription = catchAsync(async (req, res) => {
  const subscriptionId = req.body.id;
  const obj = {};

  if (req.body.status) {
    obj['status'] = req.body.status;
  }

  if (req.body.year) {
    obj['year'] = req.body.year;
  }
 
  if(isObjectEmpty(obj)){
    throw new ApiError(httpStatus.NOT_FOUND, "parameter missing for subscription update");
  }
  const result = await subscriptionService.updateSubscriptionById(subscriptionId, obj);
  res.status(httpStatus.CREATED).send({ result });
});

const deleteSubscription = catchAsync(async (req, res) => {
  const subscriptionId = req.query.id;
  const subscription = await subscriptionService.deleteSubscriptionById(subscriptionId);
  res.status(httpStatus.CREATED).send({ result: 'success' });
});


const subscriptionRequestTemplate1 = (obj,accountInfo) => {
return `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Order Confirmation</title>
    <style>
        /* Add your custom styling here */
        table {
          border-collapse: collapse;
          width: 100%;
      }
      th, td {
          border: 1px solid #ccc;
          padding: 8px;
          text-align: left;
      }
      th {
          background-color: #f2f2f2;
      }
      tr:last-child td {
          border-bottom: 2px solid #000;
      }
      thead th {
          border-top: 2px solid #000;
          border-bottom: 2px solid #000;
      }
      ul {
          list-style-type: none;
          font-size: 16px;
      }
      
      
      .bankdetails th {
          border: none;
          background-color: unset;
      }
      
      .bankdetails td {
          border: none;
      }
      .bankdetails tr:last-child td {
          border-bottom: none;
      }
    </style>
</head>
<body>
    <p style="font-size: 18px;">Dear user,<br/>
    Your order <b># ${obj.purchaseId} </b> has been placed successfully and we will activate it after payment is verified. Check the detail of your order below and pay it in Wallet/BankAccount  with your details in remarks including transcation id <b>${obj.purchaseId}</b>. After payment, please send us payment receipt through email or office address.
    If you did not request this order,please cancel it through website or contact our team.</p>
    ${bankDetailTemplate1(accountInfo)}
    <br>
   ${orderDetailTemplate1(obj)}
    <p style="font-size: 18px;">Thank you for your order!</p>
    <p style="font-size: 18px;">Best regards,<br>${config.websiteName} Team</p>
</body>
</html>
`
}

const bankDetailTemplate1 = (accountInfo) => {
  return `<table class="bankdetails">
  <tr>
      <th colspan="2">Account details:</th>
  </tr>
  <tr>
      <td style="padding-right: 10px;width: 150px;">Bank Name:</td>
      <td>${accountInfo.name}</td>
  </tr>
  <tr>
      <td style="padding-right: 10px;width: 150px;">Account Number:</td>
      <td>${accountInfo.number}</td>
  </tr>
</table>`
}

const orderDetailTemplate1 = (obj) =>{
  let template =  ` <table>
  <thead>
      <tr>
          <th style="text-align:center;">Grade</th>
          <th style="text-align:center;">Plan Name</th>
          <th style="text-align:center;">Detail</th>
          <th style="text-align:center;">year</th>
          <th style="text-align:center;">Amount</th>
      </tr>
  </thead>
  <tbody>`;
      for (let i = 0; i < obj.orderList.length; i++) {
        const item = obj.orderList[i];
        template += `<tr>`
        template += `<td>
        ${item.gradeName}
        </td>
        <td>
        ${item.planName}
        </td>
        <td>
        ${item.detail}
        </td>
        <td style="text-align:center;">
        ${item.year}
        </td>
        <td style="text-align:right;">
        Rs ${item.amount}
        </td>`
        template += `</tr>`
      }
      template += `<tr style="border-top: 2px solid #000;">
      <td colspan="4">Total Price:</td>
      <td style="text-align:right;">Rs ${obj.totalAmount}</td>
      </tr>
      <tr>
          <td colspan="4">GST:</td>
          <td style="text-align:right;">${obj.gst}%</td>
      </tr>
      <tr style="border-bottom: 2px solid #000;">
          <td colspan="4">Grand Total Price:</td>
          <td style="text-align:right;">Rs ${obj.grandtotal}</td>
      </tr>`
      template += `</tbody>
            </table>
            <br>`

        return template;
}

const subscriptionRequestTemplate = (obj,accountInfo) => {
  return `<table align="center" bgcolor="#FFFFFF" border="0" cellpadding="0" cellspacing="0" role="presentation" style="width:100%;background-color:#ffffff;background:#ffffff;border-collapse:collapse;" width="100%">
  <tbody>            
         ${bankDetailTemplate(accountInfo.name, accountInfo.number)}
         ${orderDetailTemplate(obj)}
  </tbody>
</table>`
}


const bankDetailTemplate = (bankName, accountNumber) => {
  return `<tr align="center">
<td align="center" style="padding-right:20px;padding-left:20px">
<table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="width:100%" width="100%">
    <tbody>
        <tr>
            <td align="left" style="color:#3f3f3f;font-size:18px;font-style:normal;line-height:24px;font-weight:700;font-family:'Roboto','Arial',sans-serif;padding-bottom:16px" valign="middle">
                Bank Details
            </td>
        </tr>
        <tr align="center">
            <td align="center">
                <table align="center" border="0" cellpadding="0" cellspacing="0" role="presentation" style="width:100%" width="100%">
                    <tbody>
                        <tr>
                            <td align="left" width="100" style="color:#3f3f3f;font-size:16px;font-style:normal;line-height:22px;font-weight:400;font-family:'Roboto','Arial',sans-serif;padding-bottom:8px;width:100px" valign="top">
                                Bank Name:
                            </td>
                            <td align="left" style="color:#3f3f3f;font-size:16px;font-style:normal;line-height:22px;font-weight:400;font-family:'Roboto','Arial',sans-serif;padding-bottom:8px" valign="top">
                                ${bankName}
                            </td>
                        </tr>
                        <tr>
                            <td align="left" width="100" style="color:#3f3f3f;font-size:16px;font-style:normal;line-height:22px;font-weight:400;font-family:'Roboto','Arial',sans-serif;padding-bottom:8px;width:100px" valign="top">
                                Account Number:
                            </td>
                            <td align="left" style="color:#3f3f3f;font-size:16px;font-style:normal;line-height:22px;font-weight:400;font-family:'Roboto','Arial',sans-serif;padding-bottom:8px" valign="top">
                                ${accountNumber}  
                            </td>
                        </tr>
                    </tbody>
                </table>
            </td>
        </tr>
    </tbody>
</table>
</td>
</tr>`
}


const orderDetailTemplate = (obj) => {
  let template = `<tr>
  <td align="left" style="color:#3f3f3f;font-size:18px;font-style:normal;line-height:24px;font-weight:700;font-family:'Roboto','Arial',sans-serif;padding-bottom:16px" valign="middle">
      Order Details
  </td>
</tr>
  <tr align="center" style="border-top:1pt solid black;border-bottom:1pt solid black;">
  <th align="center">Grade</th>
  <th align="center">Plan Name</th>
  <th align="center">Detail</th>
  <th align="center">Amount</th>
  <th align="center">year</th>
  </tr>
  `;
  for (let i = 0; i < obj.orderList.length; i++) {
    const item = obj.orderList[i];
    template += `<tr align="center" ${i == obj.orderList.length - 1 ? `style="border-bottom:1pt solid black;"`: ``}>`
    template += `<td align="center" style="padding-right:20px;padding-left:20px">
    ${item.gradeName}
    </td>
    <td align="center" style="padding-right:20px;padding-left:20px">
    ${item.planName}
    </td>
    <td align="center" style="padding-right:20px;padding-left:20px">
    ${item.detail}
    </td>
    <td align="center" style="padding-right:20px;padding-left:20px">
    ${item.amount}
    </td>
    <td align="center" style="padding-right:20px;padding-left:20px">
    ${item.year}
    </td>
    `
    template += `</tr>`
  }

  template += `<tr align="center"></tr>
  <tr align="center">
  <td align="left" style="padding-right:20px;padding-left:20px">
  <b>Total Amount:</b>
  </td>
  <td align="right" style="padding-right:20px;padding-left:20px">
  ${obj.totalAmount}
  </td>
  </tr>
  <tr align="center">
  <td align="left" style="padding-right:20px;padding-left:20px">
  <b>GST:</b>
  </td>
  <td align="right" style="padding-right:20px;padding-left:20px">
  ${obj.gst}
  </td>
  </tr>
  <tr align="center">
  <td align="left" style="padding-right:20px;padding-left:20px">
  <b>Grand Total:</b>
  </td>
  <td align="right" style="padding-right:20px;padding-left:20px">
  ${obj.grandtotal}
  </td>
  </tr>
  `
  return template;
}

module.exports = {
  newSubscription,
  getActivatedSubscriptions,
  getAllSubscriptions,
  editSubscription,
  deleteSubscription,
  newSubscriptionRequest,
  verifySubscriptionRequest,
  getAllSubscriptionOrder,
  cancelSubscriptionOrder,
  viewAllPendingOrders,
  viewAllActivatedOrders,
  viewPaymentHistory,
  getCancelledSubscriptionOrders
};

const express = require('express');
const authRoute = require('./auth.route');
const studentAuthRoute = require('./studentauth.route');
const userRoute = require('./user.route');
const schoolRoute = require('./school.route');
const classesRoute = require('./classes.route');
const subjectRoute = require('./subject.route');
const studentRoute = require('./student.route');
const examRoute = require('./exam.route');
const scoreRoute = require('./score.route');
const manageContentRoute = require('./managecontent.route');
const planRoute = require('./plan.route');
const subscriptionRoute = require('./subscription.route');
const deviceUserRoute = require('./deviceuserauth.route');
const statusRoute = require('./status.route');
const softwareRoute = require('./software.route');
const docsRoute = require('./docs.route');
const config = require('../../config/config');

const router = express.Router();

const defaultRoutes = [
  {
    path: '/auth',
    route: authRoute,
  },
  {
    path: '/users',
    route: userRoute,
  },
  {
    path: '/schools',
    route: schoolRoute,
  },
  /*{
    path: '/classes',
    route: classesRoute,
  },
  {
    path: '/subjects',
    route: subjectRoute,
  },*/
  {
    path: '/students',
    route: studentRoute,
  },
  /*{
    path: '/exams',
    route: examRoute,
  },*/
  {
    path: '/scores',
    route: scoreRoute,
  },
  {
    path: '/studentauths',
    route: studentAuthRoute,
  },
  {
    path: '/managecontents',
    route: manageContentRoute,
  },
  {
    path: '/plans',
    route: planRoute,
  },
   {
    path: '/subscriptions',
    route: subscriptionRoute
  },
  {
    path: '/devices',
    route: deviceUserRoute
  },
  {
    path: '/status',
    route: statusRoute
  },
  {
    path: '/softwares',
    route: softwareRoute
  }
];

const devRoutes = [
  // routes available only in development mode
  {
    path: '/docs',
    route: docsRoute,
  },
];

defaultRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

/* istanbul ignore next */
if (config.env === 'development') {
  devRoutes.forEach((route) => {
    router.use(route.path, route.route);
  });
}

module.exports = router;

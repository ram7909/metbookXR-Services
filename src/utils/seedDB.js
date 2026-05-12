const userService = require('../services/user.service');



const createSuperAdmin = () => {
  userService
    .createUser({
      name: 'SuperAdmin',
      email: 'superadmin@metabookxr.com',
      password: '6eNNb36Xg5*c',
      role: 'super'
    })
    .then(() => console.log('super admin created'))
    .catch((err) => console.log('error on super admin creation : ', err));

};

// const createAdmin = () => {
//   userService
//     .createUser({
//       name: 'Admin',
//       email: 'testschooladmin@school1.com',
//       password: 'admin@123#',
//       role: 'admin'
//     })
//     .then(() => console.log('[test]  admin created'))
//     .catch((err) => console.log('[test] error on  admin creation : ', err));

// };




const seedDB = () => {
  createSuperAdmin();
  //createAdmin();
};

module.exports = seedDB;

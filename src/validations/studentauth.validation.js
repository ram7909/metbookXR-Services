const Joi = require('joi');
const { objectId, password } = require('./custom.validation');

// const register = {
//   body: Joi.object().keys({
//     name: Joi.string().required(),
//     class: Joi.string().required(),
//     section: Joi.string().required(),
//     roll: Joi.string().required(),
//   }),
// };

const login = {
  body: Joi.object().keys({
    username: Joi.string().required(),
    password: Joi.string().required(),
  }),
};

const logout = {
  body: Joi.object().keys({
    refreshToken: Joi.string().required(),
  }),
};

const refreshTokens = {
  body: Joi.object().keys({
    refreshToken: Joi.string().required(),
  }),
};



module.exports = {
  //register,
  login,
  logout,
  refreshTokens,
};

const Joi = require('joi');

const login = {
  body: Joi.object().keys({
    username: Joi.string().required(),
    operationId: Joi.string().required(),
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

const downloadAPK = {
  body: Joi.object().keys({
    id: Joi.string().required(),
  }),
};

const updateOperationTime = {
  body: Joi.object().keys({
    operationId: Joi.string().required(),
    operationTime: Joi.number().required(),
  }),
};

module.exports = {
  login,
  logout,
  refreshTokens,
  downloadAPK,
  updateOperationTime,
};

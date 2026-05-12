const Joi = require('joi');
const { objectId } = require('./custom.validation');
const { SOFTWARE_TYPE } = require('../config/const');

const createNewSoftware = {
    body: Joi.object().keys({
        name: Joi.string().required(),
        type: Joi.string().required().valid(SOFTWARE_TYPE.TABLET, SOFTWARE_TYPE.VR),
        fileUrl: Joi.string().required()
    }),
};


const updateSoftwareVersion = {
    body: Joi.object()
        .keys({
            id: Joi.required().custom(objectId),
            name: Joi.string(),
            fileUrl: Joi.string().required()
        }),
};


const updateSoftwareInfo = {
    body: Joi.object()
        .keys({
            id: Joi.required().custom(objectId),
            name: Joi.string().required()
        }),
};

const getSoftwareVersion = {
    body: Joi.object()
        .keys({
            id: Joi.required().custom(objectId)
        }),
};

const checkSoftwareExists = {
    body: Joi.object()
        .keys({
            type: Joi.string().required().valid(SOFTWARE_TYPE.TABLET, SOFTWARE_TYPE.VR)
        })
}
module.exports = {
    createNewSoftware,
    updateSoftwareVersion,
    updateSoftwareInfo,
    getSoftwareVersion,
    checkSoftwareExists
};
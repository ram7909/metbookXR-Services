const httpStatus = require('http-status');
const { S3, ListObjectsV2Command, PutObjectCommand }  = require("@aws-sdk/client-s3")
const config = require('./../config/config');
//const { ManageContent } = require('../models');
const ApiError = require('../utils/ApiError');
const s3Client = new S3({ region: config.aws.S3.bucketRegion,credentials: { accessKeyId: config.aws.secretAccessKeyId, secretAccessKey: config.aws.secretKey}});
let bucketname = config.aws.S3.bucketName;
const START_PREFIX = config.uploadModulePrefix;
/**
 * 
 * @param {Object} body 
 * @returns {Promise<ClassInfo>}
 */
const createClassFolder = async (classId) => {
       const path = `${START_PREFIX}${classId}`;
       return createEmptyFolder(path);
};

const createSubjectFolder = async (body) => {
  const path = `${START_PREFIX}${body.classId}/${body.subjectId}`;
  return createEmptyFolder(path);
}

const createChapterFolder = async (body) => {
  const path = `${START_PREFIX}${body.classId}/${body.subjectId}/${body.chapterId}`;
  let result = await createEmptyFolder(path);
  return result;
}


const createEmptyFolder = async (path) => {
  const folderInfo = await getFolderInfo(path);
  if (folderInfo.KeyCount) {
       return;
  }
  const param = {
   Bucket: bucketname,
   Key: `${path}/`,
   }
   try {
       const response = await s3Client.send(new PutObjectCommand(param));
       return 'success';
   }catch(err){
       throw new ApiError(httpStatus.NOT_FOUND, err.message); 
   }
}

const getFolderInfo = async(path) => {
    if (!path.endsWith("/")) {
        path += "/";
    }

    const input = { // ListObjectsV2Request
        Bucket: bucketname, // required
        Prefix: path
      };
      const command = new ListObjectsV2Command(input);
      try {
      const response = await s3Client.send(command);
      return response;
      }catch(err){
        throw new ApiError(httpStatus.NOT_FOUND, err.message);
      }
}


const  getAllContents = async () => {

    const input = { // ListObjectsV2Request
        Bucket: bucketname, // required
      };
      const command = new ListObjectsV2Command(input);
      try {
      const response = await s3Client.send(command);
      return response;
      }catch(err){
        throw new ApiError(httpStatus.NOT_FOUND, err.message);
      }
};

// const uploadApk = async (key, stream, type,fields) => {
//   let param = {
//     "Bucket": bucketname,
//    // "ACL": "public-read",
//     "Key": key,
//     "Body": stream,
//     "ContentType": type
//   }
    
//   try {
//     const response = await s3Client.send(new PutObjectCommand(param));
//     return response;

//   } catch (err) {
//     throw new ApiError(httpStatus.NOT_FOUND, err.message);
//   }

// };




// /**
//  * Get content by body
//  * @param {object} body
//  * @returns {Promise<ManageContent>}
//  */
// const getManageContent = async (body) => {

//   return ManageContent.findOne(body);
// };

/**
 * Get content by id
 * @param {ObjectId} id
 * @returns {Promise<ManageContent>}
 */
// const getContentById = async (id) => {
//   return ManageContent.findById(id);
// };


/**
 * Update Content by id
 * @param {ObjectId} id
 * @param {Object} updateBody
 * @returns {Promise<ManageContent>}
 */
// const updateContentById = async (id, updateBody) => {
//   const apkContent = await getContentById(id);
//   if (!apkContent) {
//     throw new ApiError(httpStatus.NOT_FOUND, 'Content not found');
//   }
//   Object.assign(apkContent, updateBody);
//   await apkContent.save();
//   return apkContent;
// };

module.exports = {
    getAllContents,
    createClassFolder,
    //updateContentById,
    createSubjectFolder,
    createChapterFolder,
    //uploadApk,
    //getManageContent,
    //addOrUpdateContent
};

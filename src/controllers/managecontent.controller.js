const httpStatus = require('http-status');
const config = require('./../config/config');
const catchAsync = require('../utils/catchAsync');
const {manageContentService, classesService, subjectService, chapterService, moduleService } = require('../services');
//const manageContentValidation = require('../validations/managecontent.validation');
const formidable = require('formidable');
const fs = require('fs');
const ApiError = require('../utils/ApiError');
const { S3,CreateMultipartUploadCommand,UploadPartCommand, CompleteMultipartUploadCommand, AbortMultipartUploadCommand, GetObjectCommand, ListObjectsV2Command, DeleteObjectsCommand, CopyObjectCommand } = require("@aws-sdk/client-s3")
const {getSignedUrl} = require("@aws-sdk/s3-request-presigner");
const s3 = new S3({ region: config.aws.S3.bucketRegion,credentials: { accessKeyId: config.aws.secretAccessKeyId, secretAccessKey: config.aws.secretKey}});
const S3_BUCKET_NAME = config.aws.S3.bucketName;
let S3_KEY;
const START_PREFIX = config.uploadModulePrefix;
const showContentList = catchAsync(async (req, res) => {
    const contents = await manageContentService.getAllContents();
    res.status(httpStatus.CREATED).send({ contents });
  });

const newClassFolder = catchAsync(async (req, res) => {
  const obj = {
    name: req.body.grade
  }
  let classObj = await classesService.findClassByGrade(obj);
  if(classObj){
    throw new ApiError(httpStatus.NOT_FOUND, `${req.body.grade} folder already exists`);
  }else{
    try{
      const classes = await classesService.createClassRoom(obj);
      const result = await manageContentService.createClassFolder(classes._id);
      res.status(httpStatus.CREATED).send({ classes });
    }catch(err){
      throw new ApiError(httpStatus.NOT_FOUND, err.message);
    }
  }
});

const getClassFolder  = catchAsync(async (req, res) => {
  const classes = await classesService.getAllClassFolder();
  res.status(httpStatus.CREATED).send({ classes });
});

const getSubjectFolder = catchAsync(async (req, res) => {
    const subject = await subjectService.getAllSubjectFolder(req.query.classId);
    res.status(httpStatus.CREATED).send({ subject });
});

const getChapterFolder = catchAsync(async (req, res) => {
  const obj = {
    subjectId: req.query.subjectId
  }
  if(req.query.classId){
    obj.classId = req.query.classId;
  }
  const chapter = await chapterService.getAllChapterFolder(obj);
  res.status(httpStatus.CREATED).send({ chapter });
});

const getAllModule = catchAsync(async (req, res) => {
  const obj = {
    chapterId: req.query.chapterId
  }
  if (req.query.classId) {
    obj.classId = req.query.classId;
  }
  if (req.query.subjectId) {
    obj.subjectId = req.query.subjectId;
  }
  const module = await moduleService.getAllModuleFolder(obj);
  res.status(httpStatus.CREATED).send({ module });

});

const newSubjectFolder = catchAsync(async (req, res) => {

  let classObj = await classesService.getClassRoomById(req.body.classId);
  if (!classObj) {
    throw new ApiError(httpStatus.NOT_FOUND, `${req.body.classId} doesnot exists`);
  }
  const obj = {
      classId: req.body.classId,
      name: req.body.subject
  }
  const subjectObj = await subjectService.findSubjectByProperties(obj);
  if (subjectObj) {
    throw new ApiError(httpStatus.NOT_FOUND, `${req.body.subject} folder already exists`);
  } else {
    try {
      const subject = await subjectService.createSubject(obj);
      const result = await manageContentService.createSubjectFolder({classId: req.body.classId,subjectId: subject._id});
      res.status(httpStatus.CREATED).send({ subject });
    } catch (err) {
      throw new ApiError(httpStatus.NOT_FOUND, err.message);
    }
  }


});

const newChapterFolder = catchAsync(async (req, res) => {
  let classObj = await classesService.getClassRoomById(req.body.classId);
  if (!classObj) {
    throw new ApiError(httpStatus.NOT_FOUND, `${req.body.classId} doesnot exists`);
  }
 
  const subjectObj = await subjectService.getSubjectById(req.body.subjectId);
  if (!subjectObj) {
    throw new ApiError(httpStatus.NOT_FOUND, `${req.body.subjectId} doesnot exists`);
  }
  const chapterInfo = {
    classId: req.body.classId,
    subjectId: req.body.subjectId,
    name: req.body.chapterName,
    number: req.body.chapter
  }
  const chapterObj = await chapterService.findChapterByProperties(chapterInfo);
  if (chapterObj) {
    throw new ApiError(httpStatus.NOT_FOUND, `${req.body.chapterName} folder already exists`);
  } else {
    try {
    const chapter = await chapterService.createChapter(chapterInfo);
    const result = await manageContentService.createChapterFolder({classId: req.body.classId,subjectId: req.body.subjectId,chapterId: chapter._id });
    res.status(httpStatus.CREATED).send({ chapter });
  } catch (err) {
    throw new ApiError(httpStatus.NOT_FOUND, err.message);
  }
  }
});

const newModuleInDB = catchAsync(async (req, res) => {
  const moduleObj = {
      classId: req.body.classId,
      subjectId: req.body.subjectId,
      chapterId: req.body.chapterId,
      moduleName: req.body.moduleName,
      apkName: req.body.apkName,
      bundleId: req.body.bundleId,
      apkfile: req.body.apkfile,
      apkSize: req.body.apkSize || 0,
      uploadVersion: 1
  }
  const moduleInfo = await moduleService.createModule(moduleObj);
  return res.status(httpStatus.CREATED).send({ moduleInfo });
});


const updateClassFolder = catchAsync(async (req, res) => {
  const obj = {name: req.body.grade};
  let classItem = await classesService.getClassRoomById(req.body.id);
  if(!classItem){
    throw new ApiError(httpStatus.NOT_FOUND, `folder doesnot exists`);
  }
  const isChangeAvailable = classItem.name !== req.body.grade;
  if(!isChangeAvailable){
    return res.status(httpStatus.NO_CONTENT).send();
  }
  let classObj = await classesService.findClassByGrade(obj);
  if(classObj){
    throw new ApiError(httpStatus.NOT_FOUND, `${req.body.grade} folder already exists`);
  }
  const classInfo =  await classesService.updateClassRoomById(req.body.id,obj);
  return res.send({classInfo});
});

const deleteClassFolder = catchAsync(async (req, res) => {
  const classID = req.query.id;
  const {deleteSuccessCount, errorKeyList} = await deleteFolder(classID);
  // if(errorKeyList.length > 0){
  //   throw new ApiError(httpStatus.NOT_FOUND, `failed to delete ${deleteErrorCount} files`);
  // }else {
    const deleteModules = await moduleService.deleteManyModules({classId: classID});
    const deleteChapters = await chapterService.deleteManyChapters({classId: classID});
    const deleteSubjects = await subjectService.deleteManySubjects({classId: classID});
    const classInfo =  await classesService.deleteClassRoomById(classID);
    return res.status(httpStatus.CREATED).send({result: 'success'});
  // }
 
});


const updateSubjectFolder = catchAsync(async (req, res) => {
  const subjectID = req.body.id;
  const obj = {
    name: req.body.subject
  };
  const subjectObj = await subjectService.getSubjectById(subjectID);
  if(!subjectObj){
    throw new ApiError(httpStatus.NOT_FOUND, `folder doesnot exists`);
  }
  const isChangeAvailable = subjectObj.name !== req.body.subject;
  if(!isChangeAvailable){
    return res.status(httpStatus.NO_CONTENT).send();
  }
  const subjectItem = await subjectService.findSubjectByProperties({classId: subjectObj.classId, name: req.body.subject});
  if(subjectItem){
    throw new ApiError(httpStatus.NOT_FOUND, `${req.body.subject} folder already exists`);
  }
  const subjectInfo =  await subjectService.updateSubjectById(subjectID,obj);
  return res.send({subjectInfo});
});

const deleteSubjectFolder = catchAsync(async (req, res) => {
    const subjectID = req.query.id;
    const subjectInfo = await subjectService.getSubjectById(subjectID);
    const {deleteSuccessCount, errorKeyList} = await deleteFolder(`${subjectInfo.classId}/${subjectInfo.id}`);
    const deleteModules = await moduleService.deleteManyModules({subjectId: subjectID});
    const deleteChapters = await chapterService.deleteManyChapters({subjectId: subjectID});
    const deleteSubjects = await subjectService.deleteSubjectById(subjectID);
    return res.status(httpStatus.CREATED).send({result: 'success'});
 
});

const updateChapterFolder = catchAsync(async (req, res) => {
  const chapterID = req.body.id;
  const obj = {};
  if(req.body.chapterName){
    obj["name"] = req.body.chapterName
  }

  if(req.body.chapter){
    obj["number"] = req.body.chapter
  }
  const chapterObj = await chapterService.getChapterById(chapterID);
  if(!chapterObj){
    throw new ApiError(httpStatus.NOT_FOUND, `folder doesnot exists`);
  }
  const isChangeAvailable = chapterObj.name !== req.body.chapterName || chapterObj.number !== req.body.chapter;
  if(!isChangeAvailable){
    return res.status(httpStatus.NO_CONTENT).send();
  }
  const checkChapterObj = {classId: chapterObj.classId, subjectId: chapterObj.subjectId,  name: req.body.chapterName, number: req.body.chapter}
  const chapterItem = await chapterService.findChapterByProperties(checkChapterObj);
  if(chapterItem){
    throw new ApiError(httpStatus.NOT_FOUND, `${req.body.chapterName} folder already exists`);
  }
  const chapterInfo =  await chapterService.updateChapterById(chapterID,obj);
  return res.send({chapterInfo});
});

const deleteChapterFolder = catchAsync(async (req, res) => {
    const chapterID = req.query.id;
    const chapterInfo = await chapterService.getChapterById(chapterID);
    const {deleteSuccessCount, errorKeyList} = await deleteFolder(`${chapterInfo.classId}/${chapterInfo.subjectId}/${chapterInfo.id}`);
    const deleteModules = await moduleService.deleteManyModules({chapterId: chapterID});
    const deleteChapters = await chapterService.deleteChapterById(chapterID);
    return res.status(httpStatus.CREATED).send({result: 'success'});
 
});


const verifyModule = catchAsync(async (req, res) => {
  const obj = {};
  if (req.body.moduleName) {
      obj["moduleName"] = req.body.moduleName;
  }
  if (req.body.apkName) {
      obj["apkName"] = req.body.apkName;
  }
  if (req.body.bundleId) {
      obj["bundleId"] = req.body.bundleId;
  }
  if (req.body.apkfile) {
      obj["apkfile"] = req.body.apkfile;
  }

  if (req.body.classId) {
      obj["classId"] = req.body.classId;
  }

  if (req.body.subjectId) {
      obj["subjectId"] = req.body.subjectId;
  }

  if (req.body.chapterId) {
      obj["chapterId"] = req.body.chapterId;
  }

  const checkModuleObj = { apkName: obj.apkName }
  const moduleItem = await moduleService.findModuleByProperties(checkModuleObj);
  if (req.body.id) {
      const moduleID = req.body.id;
      obj["id"] = moduleID;
      const moduleObj = await moduleService.getModuleById(moduleID);
      if (!moduleObj) {
          throw new ApiError(httpStatus.NOT_FOUND, `module doesnot exists`);
      }      
      if (moduleItem && moduleItem.id !== moduleID) {
          throw new ApiError(httpStatus.NOT_FOUND, `apk already exists`);
      } else {
          return res.status(httpStatus.CREATED).send({ result: 'success' });
      }
  } else {
      if (moduleItem) {
          throw new ApiError(httpStatus.NOT_FOUND, `apk already exists`);
      } else {
          return res.status(httpStatus.CREATED).send({ result: 'success' });
      }
  }
});


const updateModuleFolder = catchAsync(async (req, res) => {
  const moduleID = req.body.id;
  const obj = {};
  if (req.body.moduleName) {
      obj["moduleName"] = req.body.moduleName
  }
  if (req.body.apkName) {
      obj["apkName"] = req.body.apkName
  }
  if (req.body.bundleId) {
      obj["bundleId"] = req.body.bundleId
  }
  if (req.body.apkfile) {
      obj["apkfile"] = req.body.apkfile
  }
  if (req.body.apkSize) {
    obj["apkSize"] = req.body.apkSize
}
  const moduleObj = await moduleService.getModuleById(moduleID);
  if (!moduleObj) {
      throw new ApiError(httpStatus.NOT_FOUND, `folder doesnot exists`);
  }
  obj["uploadVersion"] = moduleObj.uploadVersion + 1;
  const oldPath = `${moduleObj.classId}/${moduleObj.subjectId}/${moduleObj.chapterId}/${moduleObj.apkName}.apk`;
  const deleteFolderRequired = moduleObj.apkfile !== req.body.apkfile;
  const isApkNameChange = moduleObj.apkName !== req.body.apkName;
  const moduleInfo = await moduleService.updateModuleById(moduleID, obj);
  if(!deleteFolderRequired && isApkNameChange){
    const newPath = `${moduleInfo.classId}/${moduleInfo.subjectId}/${moduleInfo.chapterId}/${moduleInfo.apkName}.apk`;
    await copyFile(`${START_PREFIX}${oldPath}`,`${START_PREFIX}${newPath}`);
    let retry = 3;
    const {deleteSuccessCount: successCount, deleteErrorCount: errorCount} = await deleteFileWithRetry(oldPath,retry);
    if(errorCount > 0){
      throw new ApiError(httpStatus.NOT_FOUND, `failed to delete old file`);
    }
  }else if(deleteFolderRequired && isApkNameChange){
    const {deleteSuccessCount, deleteErrorCount} = await deleteFile(oldPath);
    if(deleteErrorCount > 0 || true){
      let retry = 3;
      const {deleteSuccessCount: successCount, deleteErrorCount: errorCount} = await deleteFileWithRetry(oldPath,retry);
      if(errorCount > 0){
        throw new ApiError(httpStatus.NOT_FOUND, `failed to delete old file`);
      }
    }
  }
  return res.status(httpStatus.CREATED).send({ moduleInfo });
});

async function deleteFileWithRetry(path,retryCount){
  const {deleteSuccessCount, deleteErrorCount} = await deleteFile(path);
  if(deleteErrorCount > 0){
    if(retryCount > 0){
      await deleteFileWithRetry(path,retryCount-1);
    }else {
      return {deleteSuccessCount, deleteErrorCount};
    }
  }else {
    return {deleteSuccessCount, deleteErrorCount};
  }
 
}

const deleteModuleFolder = catchAsync(async (req, res) => {
    const moduleID = req.query.id;
    const moduleInfo = await moduleService.getModuleById(moduleID);
    const {deleteSuccessCount, deleteErrorCount} = await deleteFile(`${moduleInfo.classId}/${moduleInfo.subjectId}/${moduleInfo.chapterId}/${moduleInfo.apkName}.apk`);
    if(deleteSuccessCount > 0){
      const deleteModules = await moduleService.deleteModuleById(moduleID);
      return res.status(httpStatus.CREATED).send({result: 'success'});
    }else {
      throw new ApiError(httpStatus.NOT_FOUND, `${moduleInfo.modelName} failed to delete`);
    }
    
});

const createPresignedUrl = catchAsync(async (req, res) => {
  const moduleDetails = await moduleService.getModuleById(req.body.key);
  if(!moduleDetails){
    throw new ApiError(httpStatus.NOT_FOUND, `${req.body.key} doesnot exists`);
  }
  const fullPath = `${START_PREFIX}${moduleDetails.classId}/${moduleDetails.subjectId}/${moduleDetails.chapterId}/${moduleDetails.id}`
  const command = new GetObjectCommand({ Bucket: S3_BUCKET_NAME, Key: fullPath });
  try {
  const url = await getSignedUrl(s3, command, { expiresIn: 3600 });
  res.status(httpStatus.CREATED).send({ url });
  }catch(err){
    throw new ApiError(httpStatus.NOT_FOUND, err.message);
  }
});

// delete all files in a folder on s3
async function deleteFolder(location) {
  let bucket = S3_BUCKET_NAME;
  let count = 0; // number of files deleted
  let errorKeyList = [];
  async function recursiveDelete(token) {
    // get the files
    const listCommand = new ListObjectsV2Command({
      Bucket: bucket, 
      Prefix: `${START_PREFIX}${location}/`,
      ContinuationToken: token
    });
    let list = await s3.send(listCommand);
    if (list.KeyCount) { // if items to delete
      // delete the files
      const deleteCommand = new DeleteObjectsCommand({
        Bucket: bucket,
        Delete: {
          Objects: list.Contents.map((item) => ({ Key: item.Key })),
          Quiet: false,
        },
      });
      let deleted = await s3.send(deleteCommand);
      count += deleted.Deleted.length;
      // log any errors deleting files
      if (deleted.Errors) {
        deleted.Errors.map((error) => {
          errorKeyList.push(error.Key);
          console.log(`${error.Key} could not be deleted - ${error.Code}`)
        });
       
      }
    }
    // repeat if more files to delete
    if (list.NextContinuationToken) {
      recursiveDelete(list.NextContinuationToken);
    }
    // return total deleted count when finished
    return {deleteSuccessCount: count, deleteErrorList: errorKeyList};
  };
  // start the recursive function
  return recursiveDelete();
};

async function deleteFile(location){
  const deleteCommand = new DeleteObjectsCommand({
    Bucket: S3_BUCKET_NAME,
    Delete: {
      Objects: [{ Key: `${START_PREFIX}${location}` }],
      Quiet: false,
    },
  });
  let deleted = await s3.send(deleteCommand);
  return  {deleteSuccessCount: deleted.Deleted ? deleted.Deleted.length : 0, deleteErrorList: deleted.Errors ? deleted.Errors.length : 0};
}


async function copyFile(oldKey, newKey){
  const input = { // CopyObjectRequest
    Bucket: S3_BUCKET_NAME, // required
    CopySource: encodeURI(`/${S3_BUCKET_NAME}/${oldKey}`), // required
    Key: newKey, // required
  }
  const command = new CopyObjectCommand(input);
  const response = await s3.send(command);
  return response;
}


// const uploadApk = catchAsync(async (req, res) => {
//   //max file size allowed to upload set to 1 gb  
//   var form = new formidable.IncomingForm({maxFileSize : 1024 * 1024 * 1024});
 
//   form.parse(req, async (err, fields, files) => {
//     if (err) {
//       return  res.status(httpStatus.FORBIDDEN).send(error.message);
//     }
//  const {value,error} = validateFields(fields);
//  if(error){
//    return res.status(httpStatus.FORBIDDEN).send(error.message);
//   }
//     let _files = files[Object.keys(files)[0]];
//     if (!_files.length) {
//       let file = _files;
//       if(!validFileType(file.originalFilename)){
//       return  res.status(httpStatus.FORBIDDEN).end('file type not supported');
//       }
//       let key = fields.apkName.endsWith('apk') ? fields.apkName : `${fields.apkName}.apk` ;//file.originalFilename;
//       let type = file.mimetype;
  
//       let classObj = await classesService.getClassRoomById(fields.classId);
//   if (!classObj) {
//     throw new ApiError(httpStatus.NOT_FOUND, `${fields.classId} doesnot exists`);
//   }
 
//   const subjectObj = await subjectService.getSubjectById(fields.subjectId);
//   if (!subjectObj) {
//     throw new ApiError(httpStatus.NOT_FOUND, `${fields.subjectId} doesnot exists`);
//   }

//       const chapterObj = await chapterService.getChapterById(fields.chapterId);
//       if (!chapterObj) {
//         return res.status(httpStatus.NOT_FOUND).end(`${req.body.chapterName} doesnot exists`);
//       }


//       let fullPath = `${START_PREFIX}${fields.classId}/${fields.subjectId}/${fields.chapterId}`//fields.path;
//       let pKey = `${fullPath}/${key}`;
//       S3_KEY = pKey;
//       let body = fs.readFileSync(file.filepath);

//       const fileSize = file.size; // total size of file
//       const chunkSize = (1024 * 1024) * 8 // 8MB defined as each parts size 
//       const numParts = Math.ceil(fileSize / chunkSize) // number of parts based on the chunkSize specified
//       const promise = [] // array to hold each async upload call 
//       const slicedData = [] // array to contain our sliced data
//       let Parts = [] //  to hold all Promise.allSettled resolve and reject response
//       let MP_UPLOAD_ID = null // contain the upload ID to use for all processes 
//       let FailedUploads = [] // array to populate failed upload
//       let  CompletedParts = [] //array to hold all completed upload even from retry upload as will be seen later
//       let content;
//       const moduleObj = {
//         classId: fields.classId,
//         subjectId: fields.subjectId,
//         chapterId: fields.chapterId,
//         moduleName: fields.moduleName,
//         apkName: fields.apkName,
//         bundleId: fields.bundleId,
//         apkfile: fields.apkfile
//       }
//       if(numParts <= 1){
//         try{
//         content = await manageContentService.uploadApk(pKey, body, type);
//         const moduleInfo =  await moduleService.addOrUpdateModule(moduleObj);
//         return res.status(httpStatus.CREATED).send({moduleInfo});
//         }catch(err){
//           return res.status(httpStatus.FORBIDDEN).send(err.message);
//         }
//       }else {
//         try {
//           //Initialize multipart upload to S3
//           const initResponse = await initiateMultipartUpload() // in real life senerio handle error with an if_else
//           MP_UPLOAD_ID = initResponse["UploadId"]; 
      
//           //Array to create upload objects for promise 
//           for (let index = 1; index <= numParts; index++) {
//               let start = (index - 1) * chunkSize
//               let end = index * chunkSize;
      
//               promise.push(uploadPart((index < numParts) ? body.subarray(start, end) : body.subarray(start), MP_UPLOAD_ID, index))
            
//               slicedData.push({ PartNumber: index, buffer: Buffer.from(body.subarray(start, end + 1)) });
//           }
      
//           // promise to upload
//           Parts = await Promise.allSettled(promise);
      
//           //check if any upload failed
//           FailedUploads = Parts.filter(f => f.status == "rejected");
      
      
//       } catch (error) {
//           // Handle error or cancel like below
//           await cancelMultipartUpload()
//           //throw new ApiError(httpStatus.NOT_FOUND, error.message);
//           return res.status(httpStatus.FORBIDDEN).send(error.message);
//       }

//       try {
//         let RetryPromise = [];
//         if(FailedUploads.length){
//             for (let i = 0; i < FailedUploads.length; i++) {
//                let [data] = slicedData.filter(f => f.PartNumber == FailedUploads[i].value.PartNumber)
//                let s = await uploadPart(data.buffer, MP_UPLOAD_ID, data.PartNumber);
//                RetryPromise.push(s);
//             }
//          }

//          CompletedParts = Parts.map(m => m.value);
//          CompletedParts.push(...RetryPromise)
         
//        } catch (error) {
//             // handle error
//             await cancelMultipartUpload()
//             //throw new ApiError(httpStatus.NOT_FOUND, error.message);
//             return res.status(httpStatus.FORBIDDEN).send(error.message);
//        }
//        const s3ParamsComplete = {
//         Key: S3_KEY,
//         Bucket: S3_BUCKET_NAME,
//         UploadId: MP_UPLOAD_ID,
//         MultipartUpload: {
//             Parts: CompletedParts
//         }
// }
// try {
//       const result = await s3.send(new CompleteMultipartUploadCommand(s3ParamsComplete));
//       const moduleInfo =  await moduleService.addOrUpdateModule(moduleObj);
//       return res.status(httpStatus.CREATED).send({ moduleInfo });
// }catch(err){
//   await cancelMultipartUpload()
//   return res.status(httpStatus.FORBIDDEN).send(error.message);
//   //return res.status(httpStatus.FORBIDDEN).send(err.message);
// }
//       //res.status(httpStatus.CREATED).send({content});
      
//       }
     
     
//     }else {
//       res.status(httpStatus.FORBIDDEN).send({error: 'file cannot be empty'});
//     }
//   });
// });



// async function initiateMultipartUpload(){
//   const initParams = {
//     Key: S3_KEY,
//     Bucket: S3_BUCKET_NAME
//   }
// try{
//   return s3.send(new CreateMultipartUploadCommand(initParams))
// }catch(err){
//   // error handler function here
//   throw new ApiError(httpStatus.NOT_FOUND, err.message);
// }
// }

// async function uploadPart(body, UploadId, partNumber){
//   const partParams = {
//       Key: S3_KEY,
//       Bucket: S3_BUCKET_NAME,
//       Body: body,
//       UploadId: UploadId,
//       PartNumber: partNumber
//   }
//   return new Promise( async (resolve, reject) => {
//       try {
//           let part = await s3.send(new UploadPartCommand(partParams))
//           resolve({ PartNumber: partNumber, ETag: part.ETag });
//       } catch (error) {
//           reject({partNumber, error});
//       }
//   })
// }  

// async function cancelMultipartUpload(){
//   const initParams = {
//     Key: S3_KEY,
//     Bucket: S3_BUCKET_NAME
//   }
//   try{
//     await s3.send(new AbortMultipartUploadCommand(initParams));
//   }catch(err){
//     // error handler function here
//     throw new ApiError(httpStatus.NOT_FOUND, err.message);
//   }
// }

// function validateFields(fields) {
//   return manageContentValidation.uploadAPK.validate(fields, {
//     abortEarly: false,
//   });
//  }

 function validFileType(filename){
  return filename.endsWith('.apk')
 }
module.exports = {
    showContentList,
    newClassFolder,
    newSubjectFolder,
    newChapterFolder,
   //uploadApk,
    createPresignedUrl,
    getSubjectFolder,
    getClassFolder,
    getChapterFolder,
    getAllModule,
    newModuleInDB,
    updateClassFolder,
    deleteClassFolder,
    updateSubjectFolder,
    deleteSubjectFolder,
    updateChapterFolder,
    deleteChapterFolder,
    verifyModule,
    updateModuleFolder,
    deleteModuleFolder
};

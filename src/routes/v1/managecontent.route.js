const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const manageContentValidation = require('../../validations/managecontent.validation');
const manageContentController = require('../../controllers/managecontent.controller');

const router = express.Router();

router
  .route('/showClass')
  .get(auth('showClassFolder'), manageContentController.getClassFolder)

//TODO: remove after testing
 router
  .route('/test')
  .get(auth('showContent'), manageContentController.showContentList);

  router
  .route('/addClass')
  .post(auth('createClassFolder'), validate(manageContentValidation.createClassFolder), manageContentController.newClassFolder);

  router
  .route('/showSubject')
  .get(auth('showSubjectFolder'),validate(manageContentValidation.getSubjectFolder), manageContentController.getSubjectFolder)

  router
  .route('/addSubject')
  .post(auth('createSubjectFolder'), validate(manageContentValidation.createSubjectFolder), manageContentController.newSubjectFolder);

  router
  .route('/showChapter')
  .get(auth('showChapterFolder'), validate(manageContentValidation.getChapterFolder), manageContentController.getChapterFolder)

  router
  .route('/addChapter')
  .post(auth('createChapterFolder'), validate(manageContentValidation.createChapterFolder), manageContentController.newChapterFolder);
  
  router
  .route('/addModule')
  .post(auth('addModule'), validate(manageContentValidation.addModule), manageContentController.newModuleInDB);


  router
  .route('/showModule')
  .get(auth('showAllModule'),validate(manageContentValidation.getModules), manageContentController.getAllModule)

  // router
  // .route('/uploadApk')
  // .post(auth('uploadAPK'), manageContentController.uploadApk);

  router
  .route('/editClass')
  .post(auth('updateClassFolder'), validate(manageContentValidation.updateClassFolder), manageContentController.updateClassFolder);

  router
  .route('/deleteClass')
  .delete(auth('deleteClassFolder'), validate(manageContentValidation.deleteClassFolder), manageContentController.deleteClassFolder);


  router
  .route('/editSubject')
  .post(auth('updateSubjectFolder'), validate(manageContentValidation.updateSubjectFolder), manageContentController.updateSubjectFolder);

  router
  .route('/deleteSubject')
  .delete(auth('deleteSubjectFolder'), validate(manageContentValidation.deleteSubjectFolder), manageContentController.deleteSubjectFolder);


  router
  .route('/editChapter')
  .post(auth('updateChapterFolder'), validate(manageContentValidation.updateChapterFolder), manageContentController.updateChapterFolder);

  router
  .route('/deleteChapter')
  .delete(auth('deleteChapterFolder'), validate(manageContentValidation.deleteChapterFolder), manageContentController.deleteChapterFolder);

  router
  .route('/editModule')
  .post(auth('updateModuleFolder'), validate(manageContentValidation.updateModuleFolder), manageContentController.updateModuleFolder);

  router
  .route('/deleteModule')
  .delete(auth('deleteModuleFolder'), validate(manageContentValidation.deleteModuleFolder), manageContentController.deleteModuleFolder);

  router
  .route('/verifyModule')
  .post(auth('verifyModuleInfo'), validate(manageContentValidation.verifyModule), manageContentController.verifyModule);


  //TODO: remove after testing
  // router
  // .route('/download')
  // .post(auth('downloadAPK'), validate(manageContentValidation.downloadAPK), manageContentController.createPresignedUrl);
  module.exports = router;
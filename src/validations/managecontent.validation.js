const Joi = require('joi');
const { objectId } = require('./custom.validation');

const createClassFolder = {
  body: Joi.object().keys({
    grade: Joi.string().required()
  }),
};

const getSubjectFolder = {
  query: Joi.object().keys({
    classId: Joi.string().custom(objectId),
  })
}

const createSubjectFolder = {
    body: Joi.object().keys({
     classId: Joi.string().custom(objectId).required(),
      subject: Joi.string().required()
    }),
  };

  const getChapterFolder = {
    query: Joi.object().keys({
      classId: Joi.string().custom(objectId),
      subjectId: Joi.string().custom(objectId).required()
    })
  }

  const createChapterFolder = {
    body: Joi.object().keys({
      classId: Joi.string().custom(objectId).required(),
      subjectId: Joi.string().custom(objectId).required(),
      chapter: Joi.string().required(),
      chapterName: Joi.string().required()
    }),
  }; 

  const addModule = {
    body: Joi.object().keys({
    classId: Joi.string().custom(objectId).required(),
    subjectId: Joi.string().custom(objectId).required(),
    chapterId: Joi.string().custom(objectId).required(),
    moduleName: Joi.string().required(),
    apkName: Joi.string().required(),
    bundleId: Joi.string().required(),
    apkfile: Joi.string().required(),
    apkSize: Joi.number()
  }),
}; 


  const uploadAPK = Joi.object({ 
      classId: Joi.string().custom(objectId).required(),
      subjectId: Joi.string().custom(objectId).required(),
      chapterId: Joi.string().custom(objectId).required(),
      moduleName: Joi.string().required(),
      apkName: Joi.string().required(),
      bundleId: Joi.string().required(),
      apkfile: Joi.string().required()
  }); 

  const downloadAPK = {
    body: Joi.object().keys({
      key: Joi.string().required()
    }),
  };

  const getModules = {
    query: Joi.object().keys({
      classId: Joi.string().custom(objectId),
      subjectId: Joi.string().custom(objectId),
      chapterId: Joi.string().custom(objectId).required()
    })
  }

  const updateClassFolder = {
    body: Joi.object()
      .keys({
        id: Joi.string().custom(objectId).required(),
        grade: Joi.string(),
      })
  };
  
  const deleteClassFolder = {
    query: Joi.object().keys({
      id: Joi.string().custom(objectId).required()
    })
  };

  const updateSubjectFolder = {
    body: Joi.object()
      .keys({
        id: Joi.string().custom(objectId).required(),
        subject: Joi.string()
      })
  };
  
  const deleteSubjectFolder = {
    query: Joi.object().keys({
      id: Joi.string().custom(objectId).required()
    })
  };


  const updateChapterFolder = {
    body: Joi.object()
      .keys({
        id: Joi.string().custom(objectId).required(),
        chapter: Joi.string(),
        chapterName: Joi.string()
      })
  };
  
  const deleteChapterFolder = {
    query: Joi.object().keys({
      id: Joi.string().custom(objectId).required()
    })
  };


  const verifyModule = {
    body: Joi.object().keys({
        id: Joi.string().custom(objectId),
        classId: Joi.string().custom(objectId).when('id', { is: Joi.exist(), then: Joi.forbidden(), otherwise: Joi.string().custom(objectId).required()}),
        subjectId: Joi.string().custom(objectId).when('id', { is: Joi.exist(), then: Joi.forbidden(), otherwise: Joi.string().custom(objectId).required() }),
        chapterId: Joi.string().custom(objectId).when('id', { is: Joi.exist(), then: Joi.forbidden(), otherwise: Joi.string().custom(objectId).required() }),
        moduleName: Joi.string().required(),
        apkName: Joi.string().required(),
        bundleId: Joi.string().required(),
        apkfile: Joi.string()
    }),
}; 


  const updateModuleFolder = {
    body: Joi.object()
      .keys({
        id: Joi.string().custom(objectId).required(),
        moduleName: Joi.string(),
        apkName: Joi.string(),
        bundleId: Joi.string(),
        apkfile: Joi.string(),
        apkSize: Joi.number()
      })
  };
  
  const deleteModuleFolder = {
    query: Joi.object().keys({
      id: Joi.string().custom(objectId).required()
    })
  };

module.exports = {
  createClassFolder,
  createSubjectFolder,
  createChapterFolder,
  uploadAPK,
  downloadAPK,
  getSubjectFolder,
  getChapterFolder,
  getModules,
  addModule,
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

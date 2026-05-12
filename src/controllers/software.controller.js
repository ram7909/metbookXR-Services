const httpStatus = require('http-status');
const config = require('./../config/config');
const catchAsync = require('../utils/catchAsync');
const { softwareService } = require('../services');
const ApiError = require('../utils/ApiError');
const { S3, DeleteObjectsCommand, CopyObjectCommand, ListObjectsV2Command } = require("@aws-sdk/client-s3");
const { SOFTWARE_TYPE } = require('../config/const');
const s3 = new S3({ region: config.aws.S3.bucketRegion, credentials: { accessKeyId: config.aws.secretAccessKeyId, secretAccessKey: config.aws.secretKey } });
const S3_BUCKET_NAME = config.aws.S3.bucketName;
const TABLET_PREFIX = config.tabletPrefix;
const VR_PREFIX = config.vrPrefix;

const addNewSoftware = catchAsync(async (req, res) => {
    const obj = {};
    if (req.body.name) {
        obj["name"] = req.body.name;
    }

    if (req.body.type) {
        obj["type"] = req.body.type;
    }

    if (req.body.fileUrl) {
        obj["fileUrl"] = req.body.fileUrl;
    }
    obj["latestVersion"] = 1;
    const softwareItem = await softwareService.findSoftwareByProperties({ type: obj.type });
    if (softwareItem) {
        throw new ApiError(httpStatus.NOT_FOUND, `software already exists`);
    } else {
        const result = await softwareService.createSoftware(obj);
        return res.status(httpStatus.CREATED).send({ result });
    }
});

const updateSoftwareVersion = catchAsync(async (req, res) => {
    const obj = {};
    if (req.body.name) {
        obj["name"] = req.body.name;
    }
    if (req.body.fileUrl) {
        obj["fileUrl"] = req.body.fileUrl;
    }
    const softwareId = req.body.id;
    const softwareItem = await softwareService.getSoftwareById(softwareId);
    if (softwareItem) {
        obj["latestVersion"] = softwareItem.latestVersion + 1;
        // const oldName = softwareItem.name;
        // const prefix = softwareItem.type == SOFTWARE_TYPE.TABLET ? TABLET_PREFIX : VR_PREFIX;
        //const oldPath = `${prefix}${softwareItem.latestVersion}/${softwareItem.name}.apk`;
        const result = await softwareService.updateSoftwareById(softwareId, obj);
        // if (obj["name"] != oldName) {
        //     let retry = 3;
        //     const { deleteSuccessCount: successCount, deleteErrorCount: errorCount } = await deleteFileWithRetry(oldPath, retry);
        //     if (errorCount > 0) {
        //         throw new ApiError(httpStatus.NOT_FOUND, `failed to delete old file`);
        //     }
        // }
        return res.status(httpStatus.CREATED).send({ result });
    } else {
        throw new ApiError(httpStatus.NOT_FOUND, `software doesnot exists`);
    }
});

const updateSoftwareInfo = catchAsync(async (req, res) => {
    const obj = {};
    if (req.body.name) {
        obj["name"] = req.body.name;
    }
    const softwareId = req.body.id;
    const softwareItem = await softwareService.getSoftwareById(softwareId);
    if (softwareItem) {
        //TODO change s3 filename
        const prefix = softwareItem.type == SOFTWARE_TYPE.TABLET ? TABLET_PREFIX : VR_PREFIX;
        const oldName = softwareItem.name;
        const oldPath = `${prefix}${softwareItem.latestVersion}/${oldName}.apk`;
        const newPath = `${prefix}${softwareItem.latestVersion}/${obj.name}.apk`;
        const response = await copyFile(`${oldPath}`, `${newPath}`);
        let retry = 3;
        const { deleteSuccessCount: successCount, deleteErrorCount: errorCount } = await deleteFileWithRetry(oldPath, retry);
        if (errorCount > 0) {
            throw new ApiError(httpStatus.NOT_FOUND, `failed to delete old file`);
        }
        // const encodedOldName = encodeURI(`${oldName}.apk`);
        // const newfileURL = softwareItem.fileUrl.replace(encodedOldName,  encodeURI(`${obj.name}.apk`));
        // obj["fileUrl"] = newfileURL;
        const result = await softwareService.updateSoftwareById(softwareId, obj);
        return res.status(httpStatus.CREATED).send({ result });
    } else {
        throw new ApiError(httpStatus.NOT_FOUND, `software doesnot exists`);
    }
});

const getSoftwareVersion = catchAsync(async (req, res) => {
    const softwareId = req.body.id;
    const softwareItem = await softwareService.getSoftwareById(softwareId);
    if (softwareItem) {
        return res.status(httpStatus.CREATED).send({ latestVersion: softwareItem.latestVersion });
    } else {
        throw new ApiError(httpStatus.NOT_FOUND, `software doesnot exists`);
    }
});

const getSoftwareList = catchAsync(async (req, res) => {
    const result = await softwareService.getAllSoftwareInfos();
    return res.status(httpStatus.CREATED).send({ result });
});

const checkSoftwareExists = catchAsync(async (req, res) => {
    const softwareItem = await softwareService.findSoftwareByProperties({ type: req.body.type });
    if (softwareItem) {
        return res.status(httpStatus.CREATED).send({ exists: true });
    } else {
        return res.status(httpStatus.CREATED).send({ exists: false });
    }

});

const deleteAllFolderInSoftware = catchAsync(async (req, res) => {
    if (!req.body.location) {
        return;
    }
    const { deleteSuccessCount, deleteErrorList } = await deleteFolder(location);
    return res.status(httpStatus.CREATED).send({ deleteSuccessCount, deleteErrorList });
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
            Prefix: `${location}/`,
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
        return { deleteSuccessCount: count, deleteErrorList: errorKeyList };
    };
    // start the recursive function
    return recursiveDelete();
};


async function deleteFileWithRetry(path, retryCount) {
    const { deleteSuccessCount, deleteErrorCount } = await deleteFile(path);
    if (deleteErrorCount > 0) {
        if (retryCount > 0) {
            await deleteFileWithRetry(path, retryCount - 1);
        } else {
            return { deleteSuccessCount, deleteErrorCount };
        }
    } else {
        return { deleteSuccessCount, deleteErrorCount };
    }

}


async function deleteFile(location) {
    const deleteCommand = new DeleteObjectsCommand({
        Bucket: S3_BUCKET_NAME,
        Delete: {
            Objects: [{ Key: `${location}` }],
            Quiet: false,
        },
    });
    let deleted = await s3.send(deleteCommand);
    return { deleteSuccessCount: deleted.Deleted ? deleted.Deleted.length : 0, deleteErrorList: deleted.Errors ? deleted.Errors.length : 0 };
}


async function copyFile(oldKey, newKey) {
    const input = { // CopyObjectRequest
        Bucket: S3_BUCKET_NAME, // required
        CopySource: encodeURI(`/${S3_BUCKET_NAME}/${oldKey}`), // required
        Key: newKey, // required
    }
    const command = new CopyObjectCommand(input);
    const response = await s3.send(command);
    return response;
}



module.exports = {
    getSoftwareList,
    addNewSoftware,
    updateSoftwareVersion,
    getSoftwareVersion,
    updateSoftwareInfo,
    deleteAllFolderInSoftware,
    checkSoftwareExists
};
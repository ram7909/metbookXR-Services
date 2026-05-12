const corsHandler = (origin, callback) => {
    console.log("[test] found origin : ", origin)
  if (['https://VRGatha-service.rwizen.in', 'https://VRGatha.in/rajoo'].indexOf(origin) !== -1) {
    callback(null, true);
  } else {
    callback(new Error('Not allowed by CORS'));
  }
};

module.exports = corsHandler;

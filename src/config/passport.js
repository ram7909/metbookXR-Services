const { Strategy: JwtStrategy, ExtractJwt } = require('passport-jwt');
const config = require('./config');
const { tokenTypes } = require('./tokens');
const { User, Student, DeviceUser, Token, School } = require('../models');
const { roles, rolesTypes } = require('./roles');

const jwtOptions = {
  secretOrKey: config.jwt.secret,
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
};

const jwtVerify = async (payload, done) => {
  try {
    if (payload.type !== tokenTypes.ACCESS) {
      throw new Error('Invalid token type');
    }
    const refreshTokenDoc = await Token.findOne({ token: payload.sub, type: tokenTypes.REFRESH }); // tokenService.verifyToken(payload.sub, tokenTypes.REFRESH);
    if (!refreshTokenDoc) {
      throw new Error('Invalid token');
    }
    const userId = refreshTokenDoc.user;
    if (payload.role && roles.includes(payload.role)) {
      if (payload.role === rolesTypes.STUDENT) {
        const studentuser = await Student.findById(userId);

        if (!studentuser) {
          return done(null, false);
        }
        const school = await School.findById(studentuser.schoolId);
        if (!school || school.status === config.schoolStatus.deactivated || school.status === config.schoolStatus.pending) {
          return done(null, false);
        }
        done(null, studentuser);
      } else if (payload.role === rolesTypes.DEVICE) {
        const deviceUser = await DeviceUser.findById(userId);
        if (!deviceUser) {
          return done(null, false);
        }
        const school = await School.findById(deviceUser.schoolId);
        if (!school || school.status === config.schoolStatus.deactivated || school.status === config.schoolStatus.pending) {
          return done(null, false);
        }
        done(null, deviceUser);
      } else {
        const user = await User.findById(userId);
        if (!user) {
          return done(null, false);
        }
        if (user.role === rolesTypes.ADMIN) {
          const school = await School.findById(user.schoolId);
          if (
            !school ||
            school.status === config.schoolStatus.deactivated ||
            school.status === config.schoolStatus.pending
          ) {
            return done(null, false);
          }
        }
        done(null, user);
      }
    } else {
      return done(null, false);
    }
  } catch (error) {
    done(error, false);
  }
};

const jwtStrategy = new JwtStrategy(jwtOptions, jwtVerify);

module.exports = {
  jwtStrategy,
};

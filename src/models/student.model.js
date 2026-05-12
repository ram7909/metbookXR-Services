const mongoose = require('mongoose');
const { toJSON, paginate } = require('./plugins');
const { roles } = require('../config/roles');
const studentSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    schoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'School' },
    roll: {
      type: String,
      required: true,
      default: '0'
    },
    role: {
      type: String,
      enum: roles,
      default: 'student',
    },
    class: {
      type: Number,
      required: true,
    },
    section: {
      type: String,
      required: true,
      trim: true,
    },
    password: {
      type: String,
      trim: true,
      minlength: 5,
      //private: true, // used by the toJSON plugin
    },
    username: {
      type: String,
      required: true,
    }
  },
  {
    timestamps: true,
  }
);

// add plugin that converts mongoose to json
studentSchema.plugin(toJSON);
studentSchema.plugin(paginate);

/**
 * Check if username is taken
 * @param {string} username - The student's username
 * @param {ObjectId} [excludeUserId] - The id of the studentUser to be excluded
 * @returns {Promise<boolean>}
 */
studentSchema.statics.isUsernameTaken = async function (username, schoolId , excludeUserId) {
  const student = await this.findOne({ username: username,schoolId: schoolId, _id: { $ne: excludeUserId } });
  return !!student;
};

/**
 * Check if password matches the student's password
 * @param {string} password
 * @returns {Promise<boolean>}
 */
studentSchema.methods.isPasswordMatch = async function (password) {
  const student = this;
  //   student.comparePassword(password, function(err, isMatch) {
  //     if (err) throw new ApiError(httpStatus.UNAUTHORIZED, 'password error');
  //     return isMatch;
  // });
  return student.password === password;
};





studentSchema.pre('save', async function (next) {
    // const student = this; 
    // if (student.isModified('password')) {
    //   student.password = await bcrypt.hash(student.password, 8);
    // }
    next();
  });
  



const Student = mongoose.model('Student', studentSchema);

module.exports = Student;

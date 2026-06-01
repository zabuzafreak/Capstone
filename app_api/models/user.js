const mongoose = require('mongoose');
const crypto = require('crypto');

//User database schematic. Email, Display Name, Role
const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    displayName: {
      type: String,
      required: true,
      trim: true
    },
    roles: {
      type: [String],
      default: ['player'],
      enum: ['player', 'organizer', 'admin']
    },
    hash: String,
    salt: String
  },
  {
    timestamps: true
  }
);

//Stores the salted hash for the password
userSchema.methods.setPassword = function(password) {
  this.salt = crypto.randomBytes(16).toString('hex');

  this.hash = crypto
    .pbkdf2Sync(password, this.salt, 1000, 64, 'sha512')
    .toString('hex');
};

//Compares the saved hash to a hash for the submitted password
userSchema.methods.validPassword = function(password) {
  const hash = crypto
    .pbkdf2Sync(password, this.salt, 1000, 64, 'sha512')
    .toString('hex');

  return this.hash === hash;
};

const User = mongoose.model('User', userSchema);
module.exports = User;

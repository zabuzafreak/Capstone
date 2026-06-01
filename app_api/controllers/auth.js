const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const User = mongoose.model('User');

//Generates a token for the user's session
const createToken = (user) => {
  return jwt.sign(
    {
      _id: user._id,
      email: user.email,
      displayName: user.displayName,
      roles: user.roles
    },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
};

//Only returns user data safe for API use
const userDataForAPI = (user) => {
  return {
    _id: user._id,
    email: user.email,
    displayName: user.displayName,
    roles: user.roles
  };
};

//Registers a new user and checks for user overlap
const register = async (req, res) => {
  try{
    const email = req.body.email ? req.body.email.trim().toLowerCase() : '';
    const password = req.body.password || '';
    const displayName = req.body.displayName ? req.body.displayName.trim() : '';

    if (!email || !password || !displayName) {
      return res.status(400).json({
        message: 'All fields are required.'
      });
    }

    const existingUser = await User.findOne({ email }).exec();
    if (existingUser) {
      return res.status(409).json({
        message: 'That email is already being used.'
      });
    }

    const user = new User({
      email,
      displayName,
      roles: ['player']
    });

    user.setPassword(password);
    await user.save();

    return res.status(201).json({
      token: createToken(user),
      user: userDataForAPI(user)
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: 'Registration failed.'
    });
  }
};

//Login a user if it exists and returns their token
const login = async (req, res) => {
  try {
   const email = req.body.email ? req.body.email.trim().toLowerCase() : '';
   const password = req.body.password || '';

   if (!email || !password) {
    return res.status(400).json({
      message: 'Both fields are required.'
    });
   }

   const user = await User.findOne({ email }).exec();

   if (!user || !user.validPassword(password)) {
    return res.status(401).json({
      message: 'Invalid email or password.'
    });
   }

   return res.status(200).json({
    token: createToken(user),
    user: userDataForAPI(user)
   });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: 'Login failed.'
    });
  }
};

//Uses the previously generated token to retrieve profile data for the logged-in user
const me = async (req, res) => {
  try {
    const user = await User.findById(req.auth._id).exec();

    if (!user) {
      return res.status(404).json({
        message: 'User not found.'
      });
    }

    return res.status(200).json({
      user: userDataForAPI(user)
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      message: 'Could not load user profile.'
    });
  }
};

module.exports = {
  register,
  login,
  me
};

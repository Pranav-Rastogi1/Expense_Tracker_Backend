const jwt=require('jsonwebtoken');
const User = require('../models/User');

// generate JWT token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '1h' });
};

// Register a new user
exports.registerUser = async (req,res) => {
    const { name, email, password,profilePhoto } = req.body;

    // validation
    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Please provide name, email and password' });
    }

    try {
        // check if user exists
        const existingUser = await User.findOne({
            email
        })
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }
        // create user
        const user = await User.create({
            name,
            email,
            password,
            profilePhoto
        });
        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                profilePhoto: user.profilePhoto,
                token: generateToken(user._id)
            });
        }
        // next();
    } catch (error) {
        res.status(500).json({ message: 'Error in registering user', error: error.message });
    }
};

// Login user
exports.loginUser = async (req, res) => {
    const { email, password } = req.body;
    if(!email || !password){
        return res.status(400).json({message:'Please provide email and password'});
    }
    try {
        const user=await User.findOne({
            email
        })
        if(!user||!(await user.matchPassword(password))){
            return res.status(401).json({message:'Invalid email or password'});
        }
        res.status(200).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            profilePhoto: user.profilePhoto,
            token: generateToken(user._id)
        });
    }
    catch(error){
        res.status(500).json({message:'Server error',error:error.message});
    }
};

// Get user profile
exports.getUserProfile = async (req, res) => {
    try{
        const user=await User.findById(req.user.id).select('-password');//-password to exclude password field
        if(!user){
            return res.status(404).json({message:'User not found'});
        }
        res.status(200).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            profilePhoto: user.profilePhoto
        });
    }catch(error){
        res.status(500).json({message:'Server error',error:error.message});
    }
};
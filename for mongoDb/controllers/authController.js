const User = require('../models/user');
const jwt = require('jsonwebtoken');
const bcrypt = require("bcrypt");
const {generateToken, generateRefreshToken} = require('../utils/generateToken');


exports.register = async (req,res)=>{
    try{
        const name = req.body.name;
        const email = req.body.email;
        const password= req.body.password;


        if(!name || !email || !password){
            return res.status(400).json({
                msg : "ALl fields are required.."
            })
        }

        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(409).json({
                msg : "User already exists.. Please Login"
            })
        }

        const user = await User.create({
            name,
            email, 
            password
        });

        const token = generateToken(user._id);

        res.status(201).json({
            msg : "User registered successfully..",
            token,
            user : {
                id : user._id,
                name : user.name,
                email : user.email,
                role : user.role,
            }
        })
    }
    catch(err){
        console.error('Register Error:', err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.login = async(req, res)=>{
    try{
        const { email, password } = req.body;

        if(!email || !password){
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ email }).select('+password');
        if(!user){
            return res.status(401).json({ msg : 'Invalid credentials'})
        }

        const isMatch = await user.comparePassword(password);
        if(!isMatch){
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {
            expiresIn : process.env.JWT_EXPIRES_IN || "1d"
        });

        res.status(200).json({
            message: 'Login successful',
            token,
            user:{
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            },
    })
    }
    catch(err){
        console.error('Login Error:', err);
        res.status(500).json({ message: 'Server error' });
    }
}

const userModel = require('../models/user.model')
const jwt = require('jsonwebtoken')
const emailService= require("../services/email.service")

/** 
* - user register controller
* - POST api/auth/register
*/

const userRegisterController = async(req,res)=>{
    const {email, name, password} =req.body;

    const isUserExits = await userModel.findOne({
        email:email
    })

    if(isUserExits){
        return res.status(422).json({
            message:"User already exits with email",
            status: "failed"
        })
    }
    
    const user = await userModel.create({
        email, 
        name,
        password
    })

    const token  =jwt.sign({
        userId: user._id
    },process.env.JWT_SECRET,
    {expiresIn:"3d"})

    res.cookie("token",token);

    res.status(201).json({
        message: "User registered successfully",
        user
    })

    await emailService.sendRegistrationEmail(user.email,user.name);

}

const userLoginController = async(req,res)=>{
    const {email, password} = req.body;

    const user = await userModel.findOne({
        email
    }).select("password")

    if(!user){
        return res.status(401).json({
            "message": "Email or password is Invalid "
        })
    }

    const isPasswordValid = await user.comparePassword(password);

    if(!isPasswordValid){
        return res.status(401).json({
            "message":"Invalid credentials "
        })
    }

    const token =  jwt.sign({
        userId: user._id
    }, process.env.JWT_SECRET)

    res.cookie("token", token)

    res.status(200).json({
        "message": "User logged in Successfully",
        user
    })

}

module.exports = {userRegisterController, userLoginController}
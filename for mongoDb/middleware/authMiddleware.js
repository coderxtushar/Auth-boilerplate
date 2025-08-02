const jwt = require('jsonwebtoken');
const User = require('../models/user');

export const isLoggedIn = async (req, res, next)=>{
    try{
        let token;

        if(req.cookies?.token){
            token = req.cookies.token;
        }

        else if(
            req.headers.authorization &&
            req.headers.authorization.startsWith("Bearer")
        ){
            token = req.headers.authorization.split(" ")[1];
        }

        if(!token){
            return res.status(401).json({
                success: false,
                msg: "Authentication failed: Access token missing",
            })
        }

        const decoded = jwt.verify(token, process.env.JWT_TOKEN_SECRET);

        const user = await User.findById(decoded.id).select("-password");
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User does not exist or has been deleted",
            })
        }

        req.user = user;
        next();
    }
    catch(e){
        console.log("Error encountered: ", e)
        res.status(401).json({ msg: 'Not authorized, token failed'})
    }
}
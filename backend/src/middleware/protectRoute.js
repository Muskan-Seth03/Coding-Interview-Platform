import { requireAuth } from "@clerk/express";

import User from "../models/User.js";

export const  protectRoute=[
    // requireAuth({signInUrl: "/sign-in"}),    // if not signed in, redirect to sign-in page
    requireAuth(),    // if not signed in, redirect to home page
    async(req,res,next)=>{
        try {
            const clerkId=req.auth().userId;
            if(!clerkId){
                return res.status(401).json({message:"Unauthorized- invalid token"});
            }
            // find user in db by clerkId
            const user= await User.findOne({clerkId});
            
            if(!user){
                return res.status(401).json({message:"User not found"});
            }
            // attach user to req object
            req.user= user;
            
            next();
            
        } catch (error) {
            console.error("Error in protectRoute middleware:", error);
            return res.status(500).json({message:"Internal server error"});        }
    },
];
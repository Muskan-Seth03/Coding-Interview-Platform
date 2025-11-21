import mongoose from "mongoose"

import  {ENV} from "./env.js"

export const connectDb= async()=>{
    try{
        const conn= await mongoose.connect(ENV.DB_URL)
        console.log("Connected to Mongodb :", conn.connection.host);
        
    }catch(error){
        console.error("Error connecting to Mongodb", error);
        process.exit(1);
    }
};
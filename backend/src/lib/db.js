import mongoose from "mongoose"

import  {ENV} from "./env.js"

export const connectDb= async()=>{
     if (!ENV.DB_URL) {
       console.error("Error: DB_URL is not defined in environment variables");
       process.exit(1);
    }
    
    try{
        const conn= await mongoose.connect(ENV.DB_URL)
        console.log("Connected to Mongodb :", conn.connection.host);
        
    }catch(error){
        console.error("Error connecting to Mongodb", error);
        process.exit(1);
    }
};
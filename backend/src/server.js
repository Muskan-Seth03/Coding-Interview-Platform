import express from "express";
import path from "path";

import {ENV} from "./lib/env.js";
import { connectDb } from "./lib/db.js";

const app= express();

const __dirname= path.resolve();

app.get("/health", (req, res)=>{
    res.status(200).json({message: "API is up and running"});
})

app.get("/books", (req, res)=>{
    res.status(200).json({message: "This is books endpoint"});
})

// make our app ready for deployment
if(ENV.NODE_ENV == "production"){
    app.use(express.static(path.join(__dirname,"../frontend/dist")));

    // in case of any route other than books and health , display index.html 
    app.get("/{*any}",(req, res)=>{
        res.sendFile(path.join(__dirname, "../frontend", "dist", "index.html"));
    })
}

// ../frontend/dist/index.html  is optimized production ready react application.



const startServer= async()=>{
    try{
        await connectDb();
        const port = ENV.PORT || 3000;
        app.listen(port, ()=>{
            console.log("server is running at port:", ENV.PORT );
        });        
    }catch(error){
        console.error("Error starting the server", error);
        process.exit(1);      
    }
}
startServer();
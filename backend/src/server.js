import express from "express";
import path from "path";
import cors from "cors";

import {ENV} from "./lib/env.js";
import { connectDb } from "./lib/db.js";
import {serve} from "inngest/express";
import {inngest, functions} from "./lib/inngest.js";

const app= express();

const __dirname= path.resolve();

app.use(express.json())
// app.use(cors())     use this for development
app.use(cors({origin: ENV.CLIENT_URL, credentials: true}))    

// credentials: true   ?? server allows browser to include cookies on request
// client_url is http://localhost:5173  frontend url for development
// and  https://coding-interview-platform-mgugx.sevalla.app  for production


app.use("/api/inngest", serve({client: inngest, functions}));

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
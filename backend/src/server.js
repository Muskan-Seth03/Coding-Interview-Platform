import express from "express";
import path from "path";
import cors from "cors";
import { clerkMiddleware } from '@clerk/express';

import {ENV} from "./lib/env.js";
import { connectDb } from "./lib/db.js";
import {serve} from "inngest/express";
import {inngest, functions} from "./lib/inngest.js";
import chatRoutes from "./routes/chatRoutes.js";
import sessionRoute from "./routes/sessionRoute.js";
const app= express();

const __dirname= path.resolve();

app.use(express.json())
// app.use(cors())     use this for development
app.use(cors({origin: ENV.CLIENT_URL, credentials: true}))    

// credentials: true   ?? server allows browser to include cookies on request
// client_url is http://localhost:5173  frontend url for development
// and  https://coding-interview-platform-mgugx.sevalla.app  for production

app.use(clerkMiddleware());     // The clerkMiddleware() function checks the request's cookies and headers for a session JWT and, if found, attaches the Auth object to the request object under the auth key.

app.use("/api/inngest", serve({client: inngest, functions}));
app.use("/api/chat", chatRoutes);
app.use("/api/sessions", sessionRoute);


app.get("/health", (req, res)=>{
    res.status(200).json({message: "API is up and running"});
})



// -- testing purpose only
// // when you pass an array of middleware to express, it automatically calls next() after each middleware and execute each middleware sequentially

// app.get("/video-calls", protectRoute, (req, res)=>{
//     res.status(200).json({message: "This is protected route for video calls"});
// })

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
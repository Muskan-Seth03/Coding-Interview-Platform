import express from "express";
import {ENV} from "./lib/env.js"

const app= express()

// console.log(ENV.PORT);

app.get("/health", (req, res)=>{
    res.status(200).json({message: "API is up and running"})
})

app.listen(ENV.PORT, ()=>{
    console.log("server is running at port:", ENV.PORT );
})
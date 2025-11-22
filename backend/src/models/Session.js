import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
    problem:{
        type:String,
        required: true
    },
    difficulty:{
        type:String,
        enum:["easy", "medium", "hard"],
        required: true
    },
    host:{      // host is type of User who created the session
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required: true
    },
    participant:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"User",
        default: null
    },
    status:{
        type: String,
        enum:["active", "completed"],
        default: "active"
    },
    callId:{
        type: String,
        default:"",
    },
}, {timestamps: true});

const Session = mongoose.model("Session", sessionSchema);

export default Session;
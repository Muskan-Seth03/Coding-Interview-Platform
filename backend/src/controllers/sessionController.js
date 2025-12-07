import Session from "../models/Session.js";
import { chatClient, streamClient } from "../lib/stream.js";

export async function createSession(req, res) {
    try {
        const {problem, difficulty}= req.body;
        const userId= req.user._id;
        const clerkId= req.user.clerkId;

        if(!problem || !difficulty){
            return res.status(400).json({message: "Problem and difficulty are required to create a session"});
        }
        // generate a unique call id for stream video call
        const callId = `session_${Date.now()}_${Math.random().toString(36).substring(7)}`

        // create session in db
        const session = await Session.create({problem, difficulty, host: userId, callId});
        
        try {
         // create stream video call
        await streamClient.video.call("default", callId).getOrCreate({
            data:{
                created_by_id: clerkId,
                custom: {problem, difficulty, sessionId: session._id.toString()}
            },
        });

        // chat messaging
        const channel= chatClient.channel("messaging", callId, {
            name: `${problem} Session`,
            created_by_id: clerkId,
            members:[clerkId]
        })

        await channel.create();
        return res.status(201).json({message: "Session created successfully", session});
    } 
    catch (streamError) {
        // Rollback: delete the session from DB if stream operations fail
        await Session.findByIdAndDelete(session._id);
        console.error("Error creating stream resources:", streamError.message);
        return res.status(500).json({message: "Failed to initialize session resources"});
    }
    } catch (error) {
     console.error("Error creating session:", error.message);
     return res.status(500).json({message: "Internal server error"});
    }
}


export async function getActiveSessions(_, res) {
    try {
        const sessions= await Session.find({status: "active"})
        .populate("host", "name profileImage email clerkId")
        .populate("participant", "name profileImage email clerkId")
        .sort({createdAt: -1})
        .limit(20);
        return res.status(200).json({sessions});

    } catch (error) {
        console.log("Error in getActiveSessions controller:", error.message);
        return res.status(500).json({message: "Internal server error"});        
    }
}


export async function getMyRecentSessions(req, res) {
    try {
        // get session user is either host or participant
        const userId= req.user._id;
        const sessions= await Session.find({
            status:"completed",
            $or:[{host: userId}, {participant: userId}],
        })
        .populate("host", "name profileImage email clerkId")
        .sort({createdAt: -1})
        .limit(20);

        return res.status(200).json({sessions});
    
    } catch (error) {
        console.log("Error in getMyRecentSessions controller", error.message);
        return res.status(500).json({message: "Internal server error"});        
    }
}

export async function getSessionById(req, res) {
    try {
        const {id}= req.params

        const session= await Session.findById(id)
        .populate("host", "name profileImage email clerkId")
        .populate("participant", "name profileImage email clerkId");
        
        // if session with that id is found
        if(!session){
            return res.status(404).json({message: "Session not found"});
        }
        return res.status(200).json({session});

    } catch (error) {
        console.log("Error in getSessionById controller:", error.message);
        return res.status(500).json({message: "Internal server error"});        
    }
}
export async function joinSession(req, res) {
    try {
        const {id}= req.params;
        const userId= req.user._id;
        const clerkId= req.user.clerkId;
        
        const session= await Session.findById(id);

        // if session with that id is found
        if(!session){
            return res.status(404).json({message: "Session not found"});
        }

        if (session.status !== "active") {  
            return res.status(400).json({ message: "Session is not active" });  
        } 
        
        // prevent host from joining their own session
        if(session.host.toString() === userId.toString()){
            return res.status(400).json({message: "Host cannot join their own session"});
        }
        
        // add user to participants if not already present
        // check if participant slot is already filled
        
        if(session.participant){
            return res.status(404).json({message: "Session is full"});
        }

        session.participant= userId;
        await session.save();

        const channel= chatClient.channel("messaging", session.callId);
        await channel.addMembers([clerkId]);
        
        return res.status(200).json({session});

    } catch (error) {
        console.log("Error in joinSession controller", error.message);
        return res.status(500).json({message: "Internal server error"});
    }
}

export async function endSession(req, res) {
    try {
        const {id}= req.params;
        const userId= req.user._id;
        const session= await Session.findById(id);
        
        if(!session){
            return res.status(404).json({message: "Session not found"});
        }
        // check if user is host, only host can end the session
        if(session.host.toString() !== userId.toString()){
            return res.status(403).json({message: "Only host can end the session"});
        }
        // check if session is already completed
        if(session.status === "completed"){
            return res.status(400).json({message: "Session is already completed"});
        }
        // if not, end the session
        session.status= "completed";
        await session.save();

        // delete stream video call
        const call= streamClient.video.call("default", session.callId);
        await call.delete({hard: true});

        //delete stream chat channel
        const channel= chatClient.channel("messaging", session.callId);
        await channel.delete();

        return res.status(200).json({message: "Session ended successfully"});

    } catch (error) {
        console.log("Error in endSession controller", error.message);
        return res.status(500).json({message: "Internal server error"});
    }
}
import {StreamChat} from 'stream-chat'
import {ENV} from "./env.js"

const apiKey= ENV.STREAM_API_KEY
const apiSecret= ENV.STREAM_API_SECRET


if(!apiKey || !apiSecret){
        console.error("STREAM_API_KEY AND STREAM_API_SECRET is missing");
}

export const chatClient= StreamChat.getInstance(apiKey, apiSecret);

export const upsertStreamUser= async(userData)=>{
    try {
        await chatClient.upsertUser(userData);
        console.log("Stream user upserted successfully:", userData);
    } catch (error) {
        console.error("Error upserting Stream user:", error);
    }
};

export const deleteStreamUser= async(userId)=>{
    await chatClient.deleteUser(userId);
    console.log("Stream user deleted successfully:", userId);
};
// add another function for genrating token 
// create 2 functions(web hooks) for user.created and user.deleted

import {Inngest} from "inngest";
import {connectDb} from "./db.js"
import User from "../models/User.js";
import { deleteStreamUser, upsertStreamUser } from "./stream.js";

export const inngest= new Inngest({id: "talent-iq"});

const syncUser= inngest.createFunction(
    {id: "sync-user"},
    {event: "clerk/user.created"},
     async ({event, step}) => {
        try {
            await connectDb();
            
            const {id, email_addresses, first_name, last_name, image_url} = event.data;
            
            // Validate required fields
            if (!id) {
                throw new Error("Missing required field: id");
            }

            const email = email_addresses?.[0]?.email_address;
            if (!email) {
                throw new Error("Missing required field: email");
            }
            
            const newUser = {
                clerkId: id,
                name: [first_name, last_name].filter(Boolean).join(" ").trim() || "Unknown",
                email,
                profileImage: image_url || ""
            };

            await User.create(newUser);

            await upsertStreamUser({
                id: newUser.clerkId.toString(),
                name: newUser.name,
                image: newUser.profileImage
            });

            return { success: true, userId: id };
            
        } catch (error) {
                console.error("Error syncing user:", error);
                throw error; // Re-throw to let Inngest handle retries
            }
        }
    );


const deleteUserFromDB= inngest.createFunction(
    {id: "delete-user-from-db"},
    {event: "clerk/user.deleted"},
    async ({event})=>{
        await connectDb();

        const {id}= event.data;

        await User.deleteOne({clerkId: id});

        try {
            await deleteStreamUser(id.toString());
        } catch (error) {
            console.error("Failed to delete user from Stream Chat:", error);
            throw error; // Let Inngest retry
        }    }
);



export const functions=[syncUser, deleteUserFromDB]
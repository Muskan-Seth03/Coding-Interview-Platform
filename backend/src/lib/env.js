import dotenv from "dotenv";

dotenv.config({quiet: true});      // this ensures that the warning of injecting env variables in file from .env 

export const ENV= {
    PORT: process.env.PORT,
    DB_URL: process.env.DB_URL,
    NODE_ENV: process.env.NODE_ENV,
}
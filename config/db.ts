import mongoose, { Mongoose } from "mongoose";

// Extend the global type to include mongoose
declare global {
    var mongoose: {
        conn: Mongoose | null;
        promise: Promise<Mongoose> | null;
    };
}

// Initialize cached connection if it doesn't exist
let cached = global.mongoose;

if (!cached) {
    cached = global.mongoose = { conn: null, promise: null };
}

interface ConnectionOptions {
    bufferCommands?: boolean;
}

async function connectDB(): Promise<Mongoose> {
    // Return cached connection if it exists
    if (cached.conn) {
        return cached.conn;
    }

    // Create new connection promise if one doesn't exist
    if (!cached.promise) {
        const opts: ConnectionOptions = {
            bufferCommands: false,
        };

        const mongoURI = process.env.MONGODB_URI;
        if (!mongoURI) {
            throw new Error('MONGODB_URI is not defined in environment variables');
        }

        // Connect to MongoDB with database name
        cached.promise = mongoose
            .connect(`${mongoURI}/quickcart`, opts)
            .then((mongooseInstance: Mongoose) => {
                return mongooseInstance;
            });
    }

    // Wait for the connection and cache it
    cached.conn = await cached.promise;
    return cached.conn;
}

export default connectDB;
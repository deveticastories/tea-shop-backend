
import mongoose from "mongoose";
import config from "./dbConfig";

const { mongoURI, dbName } = config;

interface MongooseCache {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
}

declare global {
    var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache =
    global.mongooseCache ||
    (global.mongooseCache = {
        conn: null,
        promise: null,
    });

const connectDB = async () => {
    if (!mongoURI || !dbName) {
        throw new Error("mongoURI and dbName must be defined");
    }

    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        cached.promise = mongoose.connect(mongoURI, {
            dbName,
            serverSelectionTimeoutMS: 15000,
            connectTimeoutMS: 15000,
        });
    }

    try {
        cached.conn = await cached.promise;
        console.log("MongoDB connected successfully");
        return cached.conn;
    } catch (error) {
        cached.promise = null;
        cached.conn = null;

        console.error("MongoDB connection failed:", error);
        throw error;
    }
};

const getDB = () => {
    if (!cached.conn) {
        throw new Error("Database not initialized. Call connectDB first.");
    }

    return cached.conn.connection;
};

export { connectDB, getDB };

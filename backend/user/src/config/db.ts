import mongoose from "mongoose";

const connectDb = async () => {
    const url = process.env.MONGO_URI;

    if (!url) {
        throw new Error("MONGO_URI is not define in environment variables")
    }

    try {
       await mongoose.connect(url, {
        dbName: "chatappmicroserviceapp"
       });
       console.log("Database connected succesfully")
    } catch (error) {
        console.error("Faild to connect to mongodb", error)
        process.exit(1)
    }

}
export default connectDb;
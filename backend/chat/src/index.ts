import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDb from "./config/db.js";
dotenv.config();
import chatRoutes from "./routes/chat.js";
import { app, server } from "./config/socket.js";

connectDb();

app.use(express.json());
app.use(cors());

app.use("/api/v1", chatRoutes);

const port = process.env.PORT;

server.listen(port, ()=>{
    console.log(`server is running on the port ${port}`)
})
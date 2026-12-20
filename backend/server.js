import "dotenv/config"    
import cors from "cors";
import env from "./config/validateEnv.js"; 
import express from "express";
import { connectToDatabase } from "./config/ConnectToDatabase.js";
import authRoutes from "./routes/authRoute.js"
import cookieParser from "cookie-parser";




const app = express();
app.use(cookieParser())
app.use(cors());
app.use(express.json());


// Routes

app.use("/api/auth" , authRoutes)



const port = env.PORT 

await connectToDatabase()

app.listen(port , () => {
    console.log(`server is running on port : ${port}`)
})
import "dotenv/config"
import cors from "cors";
import env from "./config/validateEnv.js";
import express from "express";
import { connectToDatabase } from "./config/ConnectToDatabase.js";
import authRoutes from "./routes/authRoute.js"
import eventRoutes from "./routes/eventRoute.js"
// import bookingRoutes from "./routes/bookinRoute.js"
import cookieParser from "cookie-parser";


const app = express();
app.use(cookieParser()); 

app.use((req, res, next) => {
  console.log("cookie header 16 :", req.headers.cookie);
  console.log("req.cookies 17:", req.cookies);
  next();
});


app.use(cors());
app.use(express.json());


// Routes

app.use("/api/auth", authRoutes);

app.use("/api/event", eventRoutes);

// app.use("/api/booking", bookingRoutes);



const port = env.PORT

await connectToDatabase()

app.listen(port, () => {
    console.log(`server is running on port : ${port}`)
})
import express from 'express';
import 'dotenv/config';

import authRoutes from './routes/auth.routes.js';
import { connectDB } from './lib/db.js';
// dotenv.config();

const app = express();
const PORT = process.env.PORT;

app.use(express.json());

app.get("/", (req, res) => {
    res.send("Hello this is GlobeTrotter")
})

app.use("/api/auth", authRoutes)

app.listen(PORT, () => {
    console.log(`Server is running on PORT http://localhost:${PORT}`)
    connectDB();
})
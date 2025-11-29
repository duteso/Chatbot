import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import bodyParser from "body-parser";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

import initWebRoute from "./routes/web.js";

dotenv.config();


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 2000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, '/public')));
app.set("views", path.join(__dirname, '/views'));

try {
    const promptPath = process.env.GEMINI_PROMPT_PATH || "prompt.md";
    const absolutePath = path.resolve(__dirname, promptPath);

    const systemInstruction = fs.readFileSync(absolutePath, "utf-8");

    app.locals.systemPrompt = systemInstruction;

} catch (error) {
    console.error("Lỗi đọc file Prompt:", error.message);
    app.locals.systemPrompt = "Bạn là trợ lý ảo AI hữu ích.";
}

initWebRoute(app);

app.listen(port, () => {
    console.log(`Server đang chạy tại http://localhost:${port}`);
});
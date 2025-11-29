import mammoth from "mammoth";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

let vanBanQuyDinh = "";

async function loadDocument() {
    try {
        if (!fs.existsSync("a.docx")) return;

        const result = await mammoth.extractRawText({ path: "a.docx" });
        vanBanQuyDinh = result.value || "";
    } catch (err) {
        console.error(err);
    }
}
loadDocument();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    tools: [
        { google_search: {} }
    ],
    systemInstruction: process.env.GEMINI_PROMPT
});

export const abcPage = (req, res) => {
    return res.render("index.ejs");
};

export const handleChat = async (req, res) => {
    try {
        const userQuestion = req.body.question;

        if (!userQuestion) {
            return res.status(400).json({ error: "Thiếu câu hỏi" });
        }

        if (!vanBanQuyDinh) {
            await loadDocument();
            if (!vanBanQuyDinh) {
                return res.status(503).json({ error: "Đang tải văn bản, thử lại sau." });
            }
        }

        const promptToSend = `
Dựa vào văn bản quy định bên dưới (và tìm kiếm khi cần), hãy trả lời người dùng.

--- VĂN BẢN QUY ĐỊNH ---
${vanBanQuyDinh}
--- HẾT ---

Câu hỏi: "${userQuestion}"
`;

        const result = await model.generateContent(promptToSend);
        const text = result.response.text();

        return res.json({ answer: text });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "AI đang lỗi, thử lại sau." });
    }
};

export default {
    abcPage,
    handleChat
};
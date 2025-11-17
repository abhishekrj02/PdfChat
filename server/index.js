import express from "express";
import cors from "cors";
import multer from "multer";
import { Queue } from "bullmq";
import dotenv from "dotenv";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

dotenv.config();

const llm = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-pro",
    temperature: 0,
    maxRetries: 2,
    apiKey: process.env.GOOGLE_API_KEY,
});

const queue = new Queue("file-upload-queue", {
    connection: {
        host: "localhost",
        port: 6379,
    },
});

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads");
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, uniqueSuffix + "-" + file.originalname);
    },
});

const upload = multer({ storage: storage });
const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());

app.get("/health", (req, res) => {
    res.json({ status: "Healthy" });
});

app.post("/upload/pdf", upload.single("pdf"), async (req, res) => {
    await queue.add(
        "file-ready",
        JSON.stringify({
            filename: req.file.originalname,
            source: req.file.destination,
            path: req.file.path,
        })
    );
    return res.json({ message: "File uploaded successfully" });
});

app.get("/chat", async (req, res) => {
    const userQuery = "Explain Query Optimization";
    const embeddings = new GoogleGenerativeAIEmbeddings({
        model: "text-embedding-004",
        apiKey: "AIzaSyAL1AslW1p-c9Wj2Dx72xKOiadKAlGecdA",
    });

    const vectorStore = await QdrantVectorStore.fromExistingCollection(
        embeddings,
        {
            url: "http://localhost:6333",
            collectionName: "langchainjs-testing",
        }
    );
    const retriever = vectorStore.asRetriever({
        k: 2,
    });
    const result = await retriever.invoke(userQuery);
    const system_prompt = `
    You are helpful AI assistant. You can use the following context as a reference.
    Context:
    ${JSON.stringify({ result })}
    `;

    const chatResult = await llm.invoke([
        ["system", system_prompt],
        ["human", userQuery],
    ]);

    return res.json({ answer: chatResult });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

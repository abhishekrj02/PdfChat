import { Worker } from "bullmq";
import { QdrantVectorStore } from "@langchain/qdrant";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import 'dotenv/config';

const worker = new Worker(
    "file-upload-queue",
    async (job) => {
        console.log("Job:", job.data);
        const data = JSON.parse(job.data);
        /*
        Path: data.path
        read pdf from path,
        chunk the pdf,
        call the openai embeddings model for each chunk,
        store the chunk in qdrant db
        */

        //load the pdf
        const loader = new PDFLoader(data.path);

        //make docs
        const docs = await loader.load();
        console.log("Docs", docs);
        console.log("Adding docs...");
        const embeddings = new GoogleGenerativeAIEmbeddings({
            model: "text-embedding-004",
            apiKey: process.env.GOOGLE_API_KEY,
        });

        const vectorStore = await QdrantVectorStore.fromExistingCollection(
            embeddings,
            {
                url: process.env.QDRANT_URL ||"http://localhost:6333",
                collectionName: "pdf-docs",
            }
        );

        await vectorStore.addDocuments(docs);
        console.log("Added docs to vector store");
    },
    {
        concurrency: 100,
        connection: {
            host: "localhost",
            port: 6379,
        },
    }
);

worker.on("failed", (job, err) => {
    console.error("❌ Job failed:", err);
});

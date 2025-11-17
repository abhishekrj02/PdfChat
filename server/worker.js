import { Worker } from "bullmq";
import { connect } from "http2";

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

    },
    {
        concurrency: 100,
        connection: {
            host: "localhost",
            port: 6379,
        },
    }
);

import express, { Express } from "express";
import http from "http";
import cors from "cors";
import "dotenv/config";
import 'module-alias/register';
import config from "@/config/config";
import { options } from "@/utils/cors";
import v1Router from "@/global/routes";
import { GrpcClientManager } from "@/grpc/client-manager";
import { grpcConfig } from "@/config/grpc.config";

export class Server {
    private app: Express;
    private port: number;
    private server: http.Server | undefined;

    constructor() {
        this.app = express();
        this.port = config.PORT;
        this.config();
        this.routes();
    }

    private config() {
        this.app.use(cors(options));
        this.app.use(express.json({ limit: "10mb" }));
    }

    private routes() {
        this.app.get("/", (req, res) => {
            res.send("Hello World");
        });
        this.app.use("/api/v1", v1Router);
    }

    public async start() {
        try {
            // Initialize gRPC clients
            GrpcClientManager.initialize(grpcConfig);
            console.log('✅ gRPC clients initialized');

            // Start the server
            this.server = http.createServer(this.app);
            this.server.listen(this.port, () => {
                console.log(`🚀 Server is running on port ${this.port}`);
            });

            this.handleGracefulShutdown();
            this.handleExeptions();
        } catch (error: any) {
            console.log(error)
            process.exit(1);
        }
    }

    private handleExeptions() {
        process.on('uncaughtException', (error) => {
            console.error('Uncaught Exception:', error);
            process.exit(1);
        });

        process.on('unhandledRejection', (reason) => {
            console.error('Unhandled Rejection:', reason);
            process.exit(1);
        });
    }

    private handleGracefulShutdown() {
        process.on("SIGINT", async () => {
            console.log("Received SIGINT. Shutting down gracefully.");
            // Close gRPC clients
            GrpcClientManager.getInstance().closeAll();
            // Close HTTP server
            this.server?.close(() => {
                process.exit(0);
            });
        });

        process.on("SIGTERM", async () => {
            console.log("Received SIGTERM. Shutting down gracefully.");
            // Close gRPC clients
            GrpcClientManager.getInstance().closeAll();
            // Close HTTP server
            this.server?.close(() => {
                process.exit(0);
            });
        });
    }

}

// Start the server
const serverInstance = new Server();
serverInstance.start();

import * as grpc from '@grpc/grpc-js';
import 'module-alias/register';
import "dotenv/config";
import config from "@/config/config";
import { startGrpcServer, stopGrpcServer } from '@/grpc/server';
import connectDB from "@/config/connection";

class Server {
    private server!: grpc.Server;

    constructor() {
        connectDB();
        this.server = startGrpcServer({ port: config.GRPC_PORT, host: config.GRPC_HOST });
    }

    public async start() {
        try {
            console.log(`🚀 Starting gRPC server on port ${config.GRPC_PORT}...`);
            this.handleGracefulShutdown();
            this.handleExeptions();
        } catch (error: any) {
            process.exit(1);
        }
    }

    
    private handleExeptions() {
        process.on('uncaughtException', (error) => {
            console.error('❌ Uncaught Exception:', error);
            process.exit(1);
        });

        process.on('unhandledRejection', (reason) => {
            console.error('❌ Unhandled Rejection:', reason);
            process.exit(1);
        });
    }

    private handleGracefulShutdown() {
        process.on("SIGINT", async () => {
            console.log("Received SIGINT. Shutting down gracefully.");
            await stopGrpcServer(this.server);
        });

        process.on("SIGTERM", async () => {
            console.log("Received SIGTERM. Shutting down gracefully.");
            await stopGrpcServer(this.server);
        });
    }

}

// Start the server
const serverInstance = new Server();
serverInstance.start();

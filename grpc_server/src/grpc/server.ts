import * as grpc from '@grpc/grpc-js';
import { FileServiceService } from '@/generated/upload';
import FileUploadGrpcService from '@/services/uploadgrpc.service';

export function startGrpcServer({ port, host }: { port: number, host: string }): grpc.Server {
    const server = new grpc.Server({
        'grpc.max_receive_message_length': 50 * 1024 * 1024,
        'grpc.max_send_message_length': 50 * 1024 * 1024
    });

    // Register the FileService
    server.addService(FileServiceService, FileUploadGrpcService);

    const callback = (err: Error | null, port: number) => {
        if (err) {
            console.error('Failed to bind gRPC server:', err);
            return;
        }
        console.log(`✅ gRPC server started on ${host}:${port}`);
    }

    server.bindAsync(`${host}:${port}`, grpc.ServerCredentials.createInsecure(), callback);
    return server;
}

export function stopGrpcServer(server: grpc.Server): Promise<void> {
    return new Promise((resolve, reject) => {
        server.tryShutdown((error?: Error) => {
            if (error) {
                console.error("Failed to shutdown gRPC server:", error);
                reject(error);
                return;
            }
            resolve();
        });
        server.forceShutdown();
    })
}
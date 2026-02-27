import { GrpcClientConfig } from '@/types/grpc.types';

export const grpcConfig: GrpcClientConfig = {
    default: {
        name: 'barnbuilder-services',
        host: process.env.GRPC_SERVICE_HOST || '0.0.0.0',
        port: parseInt(process.env.GRPC_SERVICE_PORT || '2000', 10),
    },
    services: {
        upload: {
            name: 'user-service',
            host: process.env.GRPC_SERVICE_HOST || '0.0.0.0',
            port: parseInt(process.env.GRPC_SERVICE_PORT || '2000', 10),
        }
    },
};
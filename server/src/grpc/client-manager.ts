import * as grpc from '@grpc/grpc-js';

import { ClientName, GrpcClientConfig, ServiceEndpoint } from '@/types/grpc.types';
import { BaseGrpcClient } from './base-client';

// generated clients
import { FileServiceClient } from '@/generated/upload';

// Union type for all gRPC service clients  
export type ServiceClient =  FileServiceClient

type ClientConstructor<T extends ServiceClient> = new (address: string, credentials: grpc.ChannelCredentials) => T;

interface ClientRegistryEntry {
    serviceName: string;
    Client: ClientConstructor<ServiceClient>;
}

const CLIENT_REGISTRY: Record<ClientName, ClientRegistryEntry> = {
    upload: { serviceName: 'FileService', Client: FileServiceClient as ClientConstructor<ServiceClient> }
}

export class GrpcClientManager {
    private static instance: GrpcClientManager | null = null;
    private readonly clients: Map<ClientName, BaseGrpcClient<ServiceClient>> = new Map();
    private readonly config: GrpcClientConfig;

    private constructor(config: GrpcClientConfig) {
        this.config = config;
        this.initializeAll();
    }

    static initialize(config: GrpcClientConfig): void {
        if (this.instance) {
            console.log('GrpcClientManager is already initialized.');
            return;
        }

        this.instance = new GrpcClientManager(config);
    }

    static getInstance(): GrpcClientManager {
        if (!this.instance) {
            throw new Error('GrpcClientManager not initialized. Call initialize() first');
        }
        return this.instance;
    }

    private initializeAll(): void {
        (Object.entries(CLIENT_REGISTRY) as Array<[ClientName, ClientRegistryEntry]>).forEach(([clientName, entry]) => {
            const endpoint = this.resolveEndpoint(clientName);
            const client = new BaseGrpcClient<ServiceClient>({
                host: endpoint.host,
                port: endpoint.port,
                serviceName: entry.serviceName,
                createClient: (address, credentials) => new entry.Client(address, credentials),
            });
            client.initialize();
            this.clients.set(clientName, client);
        });
    }

    private resolveEndpoint(clientName: ClientName): ServiceEndpoint {
        if (this.config.services && this.config.services[clientName]) {
            return this.config.services[clientName] as ServiceEndpoint;
        }

        if (this.config.default) {
            return this.config.default;
        }

        throw new Error(`No gRPC endpoint configured for ${clientName}`);
    }

    getServiceClient<T extends ServiceClient>(clientName: ClientName): T {
        const client = this.clients.get(clientName);
        if (!client) {
            throw new Error(`Client ${clientName} not found.`);
        }
        return client.getClient() as unknown as T;
    }
    closeAll(): void {
        this.clients.forEach(client => client.close());
        this.clients.clear();
        GrpcClientManager.instance = null;
        console.log('All gRPC clients closed');
    }
}
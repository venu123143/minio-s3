import * as grpc from '@grpc/grpc-js';

type ClientFactory<T> = (address: string, credentials: grpc.ChannelCredentials) => T;

interface BaseGrpcClientOptions<T> {
    host: string;
    port: number;
    serviceName: string;
    createClient: ClientFactory<T>;
    credentials?: grpc.ChannelCredentials;
}

export class BaseGrpcClient<T> {
    private client: T | null = null;
    private readonly address: string;
    private readonly serviceName: string;
    private readonly createClient: ClientFactory<T>;
    private readonly credentials: grpc.ChannelCredentials;

    constructor(options: BaseGrpcClientOptions<T>) {
        this.address = `${options.host}:${options.port}`;
        this.serviceName = options.serviceName;
        this.createClient = options.createClient;
        this.credentials = options.credentials ?? grpc.credentials.createInsecure();
    }

    initialize(): void {
        if (this.client) {
            return;
        }

        try {
            this.client = this.createClient(this.address, this.credentials);
        } catch (error) {
            console.log(
                "Failed to initialize gRPC client",
                this.serviceName,
                error
            );
            throw error;
        }
    }

    getClient(): T {
        if (!this.client) {
            throw new Error(`${this.serviceName} client not initialized. Call initialize() first`);
        }
        return this.client;
    }

    close(): void {
        if (this.client && typeof (this.client as any).close === 'function') {
            (this.client as any).close();
            console.log("gRPC client closed", this.serviceName);
        }
        this.client = null;

    }
}
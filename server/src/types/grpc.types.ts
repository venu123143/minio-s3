export type ClientName =
    | 'upload'

export interface ServiceEndpoint {
    name: string;
    host: string;
    port: number;
}

export type ServiceEndpointMap = Partial<Record<ClientName, ServiceEndpoint>>;

export interface GrpcClientConfig {
    /**
     * Default endpoint used when a service-specific override is not provided.
     */
    default: ServiceEndpoint;
    /**
     * Optional overrides per client. Useful when a particular service runs on a
     * different endpoint than the default.
     */
    services?: ServiceEndpointMap;
}
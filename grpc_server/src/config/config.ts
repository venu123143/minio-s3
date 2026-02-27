
export enum Environment {
    Development = 'development',
    Production = 'production',
    Testing = 'testing',
    Local = 'local'
}

const isEnvironment = (env: string): env is Environment => {
    return Object.values(Environment).includes(env as Environment);
};

const getEnvironment = (): Environment => {
    const env = process.env.NODE_ENV || Environment.Development;
    return isEnvironment(env) ? env : Environment.Development;
};

// not in use yet.
export function envVariable(variable: string, convertTo?: string): string | number | boolean {
    const envVar = process.env[variable];
    if (envVar != null && envVar !== '' && envVar !== 'undefined') {
        switch (convertTo?.toLowerCase()) {
            case 'int':
                return parseInt(envVar, 10);
            case 'string':
                return envVar.toString();
            case 'boolean':
                return !!(envVar === 'true');
            default:
                return envVar;
        }
    }
    throw new Error(`Environment variable ${variable} is not set or is empty.`);
}


interface Config {
    GRPC_PORT: number;
    GRPC_HOST: string;
    ENVIRONMENT: Environment,
    MONGO_DATABASE_URL: string;
    S3: {
        ACCESS_KEY_ID: string;
        SECRET_KEY: string;
        ENDPOINT: string;
        BUCKET_NAME: string;
        REGION: string;
        DEFAULT_TTL: number;
    };
}


const config: Config = {
    GRPC_PORT: parseInt(process.env.GRPC_PORT || '50051'),
    GRPC_HOST: process.env.GRPC_HOST || '0.0.0.0',
    ENVIRONMENT: getEnvironment(),
    MONGO_DATABASE_URL: process.env.MONGO_DATABASE_URL!,
    S3: {
        ACCESS_KEY_ID: process.env.S3_ACCESS_KEY_ID!,
        SECRET_KEY: process.env.S3_SECRET_KEY!,
        ENDPOINT: process.env.S3_ENDPOINT!,
        BUCKET_NAME: process.env.S3_BUCKET_NAME!,
        REGION: process.env.S3_REGION!,
        DEFAULT_TTL: parseInt(process.env.S3_DEFAULT_TTL || '31536000'),
    }
};

export default config;
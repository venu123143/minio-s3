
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


interface Config {
    PORT: number;
    ENVIRONMENT: Environment,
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
    PORT: parseInt(process.env.PORT || '3000'),
    ENVIRONMENT: getEnvironment(),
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
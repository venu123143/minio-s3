import { Router } from "express";
import uploadRouter from "@/routes/upload.routes";
import grpcUploadRouter from "@/routes/grpc-upload.routes";

class MainRouter {
    private router: Router;

    constructor() {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.use("/upload", uploadRouter);
        this.router.use("/grpc-upload", grpcUploadRouter);
    }

    public getRouter(): Router {
        return this.router;
    }
}

export default new MainRouter().getRouter();

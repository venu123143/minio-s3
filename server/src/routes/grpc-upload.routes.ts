import { Router } from "express";
import Middleware from "@/middleware/multer.middleware";
import { uploadFileViaGrpc, uploadMultipleFilesViaGrpc } from "@/controllers/grpc-upload.controller";

class GrpcUploadRouter {
    private router: Router;

    constructor() {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        /**
         * @route   POST /api/grpc-upload/single
         * @desc    Upload a single file via gRPC
         * @access  Public
         */
        this.router.post("/single", Middleware.uploadMiddleware.single("file"), uploadFileViaGrpc, Middleware.handleMulterError);

        /**
         * @route   POST /api/grpc-upload/multiple
         * @desc    Upload multiple files via gRPC
         * @access  Public
         */
        this.router.post("/multiple", Middleware.uploadMiddleware.array("files", 10), uploadMultipleFilesViaGrpc);
    }

    public getRouter(): Router {
        return this.router;
    }
}

export default new GrpcUploadRouter().getRouter();
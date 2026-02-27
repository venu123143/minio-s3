import { Router } from "express";
import Middleware from "@/middleware/multer.middleware";
import uploadController from "@/controllers/upload.controller";

class UploadRouter {
    private router: Router;

    constructor() {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.post("/", Middleware.uploadMiddleware.single("file"), uploadController.uploadFile, Middleware.handleMulterError);
        this.router.get("/", uploadController.getFile);
        this.router.get("/all", uploadController.getFiles);
        this.router.delete("/", uploadController.deleteFile);
        this.router.patch("/make-bucket-public", uploadController.makeBucketPublic);
    }

    public getRouter(): Router {
        return this.router;
    }
}

export default new UploadRouter().getRouter();


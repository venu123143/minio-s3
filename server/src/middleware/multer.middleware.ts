import { NextFunction, Request, Response } from "express";
import multer from "multer";

const uploadMiddleware = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 1024 * 1024 * 5, // 5MB
    },
});

const handleMulterError = (err: any, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                message: "File size exceeds 5MB limit",
            });
        }

        return res.status(400).json({
            success: false,
            message: err.message,
        });
    }

    next(err);
};

export default {
    uploadMiddleware,
    handleMulterError
}
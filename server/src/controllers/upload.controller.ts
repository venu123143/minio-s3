import { Request, Response } from "express";
import uploadService from "@/services/upload.service";
import s3Service from "@/services/s3.service";
import config from "@/config/config";

const uploadFile = async (req: Request, res: Response) => {
    try {
        const file = req.file;
        if (!file) {
            return res.status(400).json({ message: "File is required" });
        }
        const result = await uploadService.processFile(file);
        res.status(200).json({ message: "File uploaded successfully", data: result });

    } catch (error: any) {
        res.status(500).json({ message: "Internal Server Error" });

    }
};

const getFile = async (req: Request, res: Response) => {
    try {
        const { fileName } = req.query;
        if (!fileName) {
            return res.status(400).json({ message: "Key is required" });
        }
        const file = await s3Service.getFileUrl(fileName as string);
        res.status(200).json({ message: "File retrieved successfully", data: file });
    } catch (error: any) {
        res.status(500).json({ message: "Internal Server Error" });
    }
}

const getFiles = async (req: Request, res: Response) => {
    try {
        const files = await s3Service.getAllFiles();
        res.status(200).json({ message: "Files retrieved successfully", data: files });
    } catch (error: any) {
        res.status(500).json({ message: "Internal Server Error" });
    }
}

const deleteFile = async (req: Request, res: Response) => {
    try {
        const { fileName } = req.query;
        if (!fileName) {
            return res.status(400).json({ message: "Key is required" });
        }
        await s3Service.deleteFile(fileName as string);
        res.status(200).json({ message: "File deleted successfully" });
    } catch (error: any) {
        res.status(500).json({ message: "Internal Server Error" });
    }
}

const makeBucketPublic = async (req: Request, res: Response) => {
    try {
        await s3Service.makeBucketPublic(config.S3.BUCKET_NAME);
        res.status(200).json({ message: "Bucket made public successfully" });
    } catch (error: any) {
        res.status(500).json({ message: "Internal Server Error" });
    }
}


export default {
    uploadFile,
    getFile,
    getFiles,
    deleteFile,
    makeBucketPublic
}
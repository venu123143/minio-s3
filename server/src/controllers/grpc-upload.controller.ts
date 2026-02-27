import { Request, Response } from 'express';
import uploadGrpcService from '@/grpc/services/uploadgrpc.service';

/**
 * Upload file using gRPC client streaming
 */
export const uploadFileViaGrpc = async (req: Request, res: Response): Promise<void> => {
    try {
        if (!req.file) {
            res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
            return;
        }

        const { originalname, mimetype, buffer } = req.file;
        console.log(originalname, mimetype)
        // Upload file via gRPC
        const result = await uploadGrpcService.uploadFile(buffer, originalname, mimetype);

        res.status(200).json({
            success: true,
            message: 'File uploaded successfully via gRPC',
            data: {
                storage_path: result.storage_path,
                file_size: result.file_size,
                file_type: result.file_type
            }
        });
    } catch (error) {
        console.error('gRPC upload error:', error);
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : 'Failed to upload file via gRPC'
        });
    }
};

/**
 * Upload multiple files using gRPC client streaming
 */
export const uploadMultipleFilesViaGrpc = async (req: Request, res: Response): Promise<void> => {
    try {
        const files = req.files as Express.Multer.File[];

        if (!files || files.length === 0) {
            res.status(400).json({
                success: false,
                message: 'No files uploaded'
            });
            return;
        }

        // Upload all files in parallel
        const uploadPromises = files.map(file => uploadGrpcService.uploadFile(file.buffer, file.originalname, file.mimetype));

        const results = await Promise.all(uploadPromises);

        res.status(200).json({
            success: true,
            message: `${results.length} file(s) uploaded successfully via gRPC`,
            data: results.map(result => ({
                storage_path: result.storage_path,
                file_size: result.file_size,
                file_type: result.file_type
            }))
        });
    } catch (error) {
        console.error('gRPC multiple upload error:', error);
        res.status(500).json({
            success: false,
            message: error instanceof Error ? error.message : 'Failed to upload files via gRPC'
        });
    }
};

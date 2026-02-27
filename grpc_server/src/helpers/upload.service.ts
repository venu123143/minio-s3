
import * as grpc from "@grpc/grpc-js";
import { PassThrough } from "stream";
import path from "path";
import s3Service from "@/helpers/s3.service";
import { FolderNameEnum } from "@/helpers/s3.service";
import { type UploadFileRequest, type UploadFileResponse } from "@/generated/upload";
import uploadRepository from "@/repository/upload.repository"
import config from "@/config/config";

interface StreamState {
    fileName: string;
    mimeType: string;
    totalSize: number;
}

export class FileUploadService {

    public initializeStream(call: grpc.ServerReadableStream<UploadFileRequest, UploadFileResponse>, state: StreamState, callback: grpc.sendUnaryData<UploadFileResponse>, fail: (code: grpc.status, message: string) => void): void {
        const passThrough = new PassThrough();

        call.on("data", (req) =>
            this.handleChunk(req, state, passThrough, fail)
        );

        call.on("end", () =>
            this.completeUpload(state, passThrough, callback, fail)
        );

        call.on("error", () => {
            passThrough.destroy();
            fail(grpc.status.INTERNAL, "Stream error occurred");
        });
    }

    private handleChunk(req: UploadFileRequest, state: StreamState, stream: PassThrough, fail: (code: grpc.status, message: string) => void): void {
        try {
            if (!state.fileName && req.file_name)
                state.fileName = req.file_name;

            if (!state.mimeType && req.mime_type)
                state.mimeType = req.mime_type;

            if (req.chunk?.length) {
                const buffer = Buffer.from(req.chunk);
                state.totalSize += buffer.length;
                stream.write(buffer);
            }
        } catch {
            stream.destroy();
            fail(grpc.status.INTERNAL, "Failed to process file chunk");
        }
    }

    private async completeUpload(state: StreamState, stream: PassThrough, callback: grpc.sendUnaryData<UploadFileResponse>, fail: (code: grpc.status, message: string) => void): Promise<void> {
        try {
            if (!state.fileName)
                return fail(grpc.status.INVALID_ARGUMENT, "File name is required");

            stream.end();

            const finalName = this.generateUniqueFileName(state.fileName);

            const storagePath = await s3Service.uploadStream(
                finalName,
                stream,
                state.fileName,
                state.mimeType || "application/octet-stream",
                state.totalSize,
                FolderNameEnum.FILES
            );

            const fileDoc = await uploadRepository.createFile({
                file_name: finalName,
                original_name: state.fileName,
                mime_type: state.mimeType || "application/octet-stream",
                size: state.totalSize,
                url: storagePath,
                key: finalName,
                bucket: config.S3.BUCKET_NAME,
                is_deleted: false,
            });
            callback(null, {
                storage_path: storagePath,
                file_size: state.totalSize,
                file_type: state.mimeType || "application/octet-stream",
            });

        } catch (err) {
            stream.destroy();
            fail(
                grpc.status.INTERNAL,
                err instanceof Error ? err.message : "Upload failed"
            );
        }
    }

    private generateUniqueFileName(originalName: string): string {
        const ext = path.extname(originalName);
        const base = path.basename(originalName, ext).replace(/\s+/g, "_");
        return `${base}_${Date.now()}_${Math.floor(Math.random() * 1e9)}${ext}`;
    }
}

export default new FileUploadService();
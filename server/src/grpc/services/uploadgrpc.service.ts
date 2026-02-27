import * as grpc from '@grpc/grpc-js';
import { GrpcClientManager } from '@/grpc/client-manager';
import {
    FileServiceClient,
    UploadFileRequest,
    UploadFileResponse
} from '@/generated/upload';
import { Readable } from 'stream';

/**
 * Upload a file using client streaming gRPC
 * @param fileBuffer - The file buffer to upload
 * @param fileName - Original file name
 * @param mimeType - MIME type of the file
 * @param chunkSize - Size of each chunk (default 64KB)
 */
const uploadFile = async (
    fileBuffer: Buffer,
    fileName: string,
    mimeType: string,
    chunkSize: number = 64 * 1024
): Promise<UploadFileResponse> => {
    const uploadClient = GrpcClientManager.getInstance().getServiceClient<FileServiceClient>('upload');

    return new Promise<UploadFileResponse>((resolve, reject) => {
        // Create a client streaming call
        const call = uploadClient.uploadFile((error: grpc.ServiceError | null, response: UploadFileResponse) => {
            if (error) {
                console.error('Upload failed:', error);
                reject(error);
            } else {
                console.log('Upload successful:', response);
                resolve(response);
            }
        });

        // Handle stream errors
        call.on('error', (error) => {
            console.error('Stream error:', error);
            reject(error);
        });

        // Function to write chunks recursively
        const writeChunks = (offset: number, isFirstChunk: boolean) => {
            if (offset >= fileBuffer.length) {
                // All chunks sent, signal end of stream
                call.end();
                return;
            }

            const end = Math.min(offset + chunkSize, fileBuffer.length);
            const chunk = fileBuffer.subarray(offset, end);

            const request: UploadFileRequest = {
                chunk: chunk,
                file_name: isFirstChunk ? fileName : '',
                mime_type: isFirstChunk ? mimeType : '',
            };

            // Write chunk to stream
            const canContinue = call.write(request);

            if (canContinue) {
                // Can write more immediately
                writeChunks(end, false);
            } else {
                // Buffer is full, wait for drain event
                call.once('drain', () => {
                    writeChunks(end, false);
                });
            }
        };

        // Start writing chunks
        writeChunks(0, true);
    });
};

/**
 * Upload a file from a readable stream using client streaming gRPC
 * @param fileStream - Readable stream of the file
 * @param fileName - Original file name
 * @param mimeType - MIME type of the file
 * @param chunkSize - Size of each chunk (default 64KB)
 */
const uploadFileStream = async (
    fileStream: Readable,
    fileName: string,
    mimeType: string,
    chunkSize: number = 64 * 1024
): Promise<UploadFileResponse> => {
    const uploadClient = GrpcClientManager.getInstance().getServiceClient<FileServiceClient>('upload');

    return new Promise<UploadFileResponse>((resolve, reject) => {
        const call = uploadClient.uploadFile((error: grpc.ServiceError | null, response: UploadFileResponse) => {
            if (error) {
                console.error('Upload failed:', error);
                reject(error);
            } else {
                console.log('Upload successful:', response);
                resolve(response);
            }
        });

        call.on('error', (error) => {
            console.error('Stream error:', error);
            reject(error);
        });

        let isFirstChunk = true;
        let buffer = Buffer.alloc(0);
        let isPaused = false;

        const writeBufferedChunks = () => {
            while (buffer.length >= chunkSize && !isPaused) {
                const toSend = buffer.subarray(0, chunkSize);
                buffer = buffer.subarray(chunkSize);

                const request: UploadFileRequest = {
                    chunk: toSend,
                    file_name: isFirstChunk ? fileName : '',
                    mime_type: isFirstChunk ? mimeType : '',
                };

                const canContinue = call.write(request);
                isFirstChunk = false;

                if (!canContinue) {
                    // Pause reading from file stream
                    isPaused = true;
                    fileStream.pause();
                    
                    // Resume when drain event fires
                    call.once('drain', () => {
                        isPaused = false;
                        fileStream.resume();
                        writeBufferedChunks();
                    });
                    break;
                }
            }
        };

        fileStream.on('data', (chunk: Buffer) => {
            buffer = Buffer.concat([buffer, chunk]);
            writeBufferedChunks();
        });

        fileStream.on('end', () => {
            // Send remaining buffer
            if (buffer.length > 0) {
                const request: UploadFileRequest = {
                    chunk: buffer,
                    file_name: isFirstChunk ? fileName : '',
                    mime_type: isFirstChunk ? mimeType : '',
                };
                call.write(request);
            }

            call.end();
        });

        fileStream.on('error', (error) => {
            console.error('File stream error:', error);
            call.cancel();
            reject(error);
        });
    });
};

export default {
    uploadFile,
    uploadFileStream
};

import { Schema, model, Document } from "mongoose";

/* ================================
   Interfaces
================================ */

export interface IFile {
    file_name: string;
    original_name: string;
    mime_type: string;
    size: number;
    url: string;
    key: string; // S3 / MinIO object key
    bucket?: string;
    is_deleted?: boolean;
}

/* ================================
   Document Type
================================ */

export interface FileDocument extends IFile, Document { }

/* ================================
   Schema
================================ */

const fileSchema = new Schema<FileDocument>(
    {
        file_name: { type: String, required: true },
        original_name: { type: String, required: true },
        mime_type: { type: String, required: true },
        size: { type: Number, required: true },
        url: { type: String, required: true },
        key: { type: String, required: true },
        bucket: { type: String },
        is_deleted: { type: Boolean, default: false },
    },
    {
        versionKey: false,
        timestamps: true,
    }
);

/* ================================
   Model
================================ */

export const FileModel = model<FileDocument>("files", fileSchema);
export default fileSchema;
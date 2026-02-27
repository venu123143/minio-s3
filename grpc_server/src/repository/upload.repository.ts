import { IFile, FileModel } from "@/models/file.model";

/* ================================
   Create File
================================ */

const createFile = async (file: IFile) => {
    return await FileModel.create(file);
};

/* ================================
   Get File By ID
================================ */

const getFileById = async (id: string) => {
    return await FileModel.findById(id);
};

/* ================================
   Delete File (Soft Delete)
================================ */

const deleteFile = async (id: string) => {
    return await FileModel.findByIdAndUpdate(id, { is_deleted: true }, { new: true });
};

/* ================================
   Export Service
================================ */

export default {
    createFile,
    getFileById,
    deleteFile,
};
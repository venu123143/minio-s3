import path from "path"
import s3Service from "@/services/s3.service"

export interface IFile {
    filename: string
    mimetype: string
    buffer: Buffer<ArrayBuffer>
    size: number
    originalName: string
}

const processFile = async (file: Express.Multer.File) => {
    // Bun/Hono File => get ArrayBuffer
    const fileExtension = path.extname(file.originalname)
    const basename = path.basename(file.originalname, fileExtension).replace(/ /g, '_')
    const uniqueSuffix = Date.now() + '_' + Math.round(Math.random() * 1e9)
    const finalName = `${basename}_${uniqueSuffix}${fileExtension}`
    const buffer = Buffer.from(file.buffer)

    const s3File: IFile = {
        filename: finalName,
        mimetype: file.mimetype,
        buffer: buffer,
        size: buffer.length,
        originalName: file.originalname,
    }
    // Upload to S3
    const uploadFileName = await s3Service.uploadFile(s3File)

    return {
        file_size: buffer.length,
        file_type: file.mimetype,
        storage_path: uploadFileName,
    }
}

export default {
    processFile,
}
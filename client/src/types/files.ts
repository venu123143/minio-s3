export interface FileRecord {
  id: string
  name: string
  size: number
  mimeType: string
  updatedAt: string
}

/** Server list item from GET /upload/all */
export interface ServerFileItem {
  key: string
  size: number
  last_modified: string
  etag?: string
  public_url?: string
}

export interface ListFilesResponse {
  message?: string
  data: { files: ServerFileItem[] }
}

export interface UploadFileResponse {
  message?: string
  data: { file_size: number; file_type: string; storage_path: string }
}

export interface GetFileUrlResponse {
  message?: string
  data: string
}

import type {
  FileRecord,
  ListFilesResponse,
  UploadFileResponse,
  GetFileUrlResponse,
} from "@/types/files"

const baseUrl = (import.meta.env.VITE_API_URL ?? "").trim()

function getUrl(path: string): string {
  const base = baseUrl.replace(/\/$/, "")
  const p = path.replace(/^\//, "")
  return p ? `${base}/${p}` : base
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `HTTP ${res.status}`)
  }
  if (res.headers.get("content-type")?.includes("application/json")) {
    return res.json() as Promise<T>
  }
  return undefined as T
}

/** Infer mime type from key (file extension) for display/preview */
function mimeFromKey(key: string): string {
  const ext = key.split(".").pop()?.toLowerCase() ?? ""
  const map: Record<string, string> = {
    webm: "video/webm",
    mp4: "video/mp4",
    mov: "video/quicktime",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    gif: "image/gif",
    webp: "image/webp",
    pdf: "application/pdf",
  }
  return map[ext] ?? "application/octet-stream"
}

function serverItemToRecord(item: { key: string; size: number; last_modified: string }): FileRecord {
  const name = item.key.split("/").pop() ?? item.key
  return {
    id: item.key,
    name,
    size: item.size,
    mimeType: mimeFromKey(item.key),
    updatedAt: typeof item.last_modified === "string" ? item.last_modified : new Date(item.last_modified).toISOString(),
  }
}

/** GET /upload/all – list all files in the bucket */
export async function listFiles(): Promise<FileRecord[]> {
  const res = await fetch(getUrl("upload/all"))
  const data = await handleResponse<ListFilesResponse>(res)
  const files = data.data?.files ?? []
  return files.map(serverItemToRecord)
}

/** POST /upload – upload a file (form field: file) */
export async function uploadFile(file: File): Promise<void> {
  const form = new FormData()
  form.append("file", file)
  const res = await fetch(getUrl("upload"), {
    method: "POST",
    body: form,
  })
  await handleResponse<UploadFileResponse>(res)
}

/** GET /upload?fileName=<key> – get signed URL for preview/download */
export async function getFileUrl(key: string): Promise<string> {
  const url = new URL(getUrl("upload"))
  url.searchParams.set("fileName", key)
  const res = await fetch(url.toString())
  const data = await handleResponse<GetFileUrlResponse>(res)
  return data.data
}

/** Replace = delete old by key + upload new file (backend has no replace endpoint) */
export async function updateFile(key: string, file: File): Promise<FileRecord> {
  await deleteFile(key)
  const form = new FormData()
  form.append("file", file)
  const res = await fetch(getUrl("upload"), { method: "POST", body: form })
  const data = await handleResponse<UploadFileResponse>(res)
  const d = data.data
  return {
    id: d.storage_path,
    name: file.name,
    size: d.file_size,
    mimeType: d.file_type,
    updatedAt: new Date().toISOString(),
  }
}

/** DELETE /upload?fileName=<key> */
export async function deleteFile(key: string): Promise<void> {
  const url = new URL(getUrl("upload"))
  url.searchParams.set("fileName", key)
  const res = await fetch(url.toString(), { method: "DELETE" })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `HTTP ${res.status}`)
  }
}

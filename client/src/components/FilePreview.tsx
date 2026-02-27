import { useEffect, useRef, useState } from "react"
import { File, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FileTypeIcon } from "@/components/FileTypeIcon"
import type { FileRecord } from "@/types/files"
import { getFileUrl } from "@/api/files"
import { cn } from "@/lib/utils"

interface FilePreviewProps {
  file: FileRecord | null
  onReplace?: (file: FileRecord, newFile: File) => void
  onDelete?: (file: FileRecord) => void
  className?: string
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function FilePreview({ file, onReplace, onDelete, className }: FilePreviewProps) {
  const [url, setUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const replaceInputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (!file) {
      setUrl(null)
      setError(null)
      return
    }
    let cancelled = false
    setError(null)
    setLoading(true)
    setUrl(null)
    getFileUrl(file.id)
      .then((u) => {
        if (!cancelled) setUrl(u)
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load")
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [file?.id])

  if (!file) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center rounded-lg border bg-muted/30 p-8 text-center text-muted-foreground",
          className
        )}
      >
        <File className="size-12" />
        <p className="mt-2 text-sm">Select a file to preview</p>
      </div>
    )
  }

  const isImage = file.mimeType.startsWith("image/")
  const isVideo = file.mimeType.startsWith("video/")
  const isPdf = file.mimeType === "application/pdf"

  const handleReplaceClick = () => replaceInputRef.current?.click()

  const handleReplaceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFile = e.target.files?.[0]
    if (newFile && onReplace) onReplace(file, newFile)
    e.target.value = ""
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium">{file.name}</p>
          <p className="text-xs text-muted-foreground">
            {formatSize(file.size)} · {new Date(file.updatedAt).toLocaleString()}
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          {onReplace && (
            <>
              <input
                ref={replaceInputRef}
                type="file"
                className="hidden"
                onChange={handleReplaceChange}
              />
              <Button type="button" variant="outline" size="sm" onClick={handleReplaceClick}>
                Replace
              </Button>
            </>
          )}
          {onDelete && (
            <Button type="button" variant="destructive" size="sm" onClick={() => onDelete(file)}>
              Delete
            </Button>
          )}
        </div>
      </div>

      <div className="min-h-[200px] flex-1 overflow-auto rounded-lg border bg-muted/20">
        {loading && (
          <div className="flex h-[200px] items-center justify-center">
            <Loader2 className="size-8 animate-spin text-muted-foreground" />
          </div>
        )}
        {error && (
          <div className="flex h-[200px] items-center justify-center text-destructive">
            {error}
          </div>
        )}
        {url && !loading && !error && (
          <>
            {isImage && (
              <img
                src={url}
                alt={file.name}
                className="max-h-[70vh] w-full object-contain"
              />
            )}
            {isVideo && (
              <video
                src={url}
                controls
                className="max-h-[70vh] w-full"
              />
            )}
            {isPdf && (
              <iframe
                src={url}
                title={file.name}
                className="h-[70vh] w-full border-0"
              />
            )}
            {!isImage && !isVideo && !isPdf && (
              <div className="flex flex-col items-center justify-center gap-2 p-8">
                <FileTypeIcon mimeType={file.mimeType} size={48} />
                <a
                  href={url}
                  download={file.name}
                  className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  Download
                </a>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

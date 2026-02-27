import { useCallback, useRef, useState } from "react"
import { Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface FileUploadZoneProps {
  onUpload: (files: File[]) => Promise<void>
  disabled?: boolean
  className?: string
}

export function FileUploadZone({ onUpload, disabled, className }: FileUploadZoneProps) {
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFiles = useCallback(
    async (fileList: FileList | null) => {
      if (!fileList?.length) return
      setError(null)
      setUploading(true)
      try {
        const files = Array.from(fileList)
        await onUpload(files)
      } catch (e) {
        setError(e instanceof Error ? e.message : "Upload failed")
      } finally {
        setUploading(false)
        if (inputRef.current) inputRef.current.value = ""
      }
    },
    [onUpload]
  )

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragging(false)
      if (disabled || uploading) return
      handleFiles(e.dataTransfer.files)
    },
    [disabled, uploading, handleFiles]
  )

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(true)
  }, [])

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
  }, [])

  const onBrowse = useCallback(() => {
    if (disabled || uploading) return
    inputRef.current?.click()
  }, [disabled, uploading])

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      handleFiles(e.target.files)
    },
    [handleFiles]
  )

  return (
    <div className={cn("space-y-2", className)}>
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onClick={onBrowse}
        className={cn(
          "flex min-h-[160px] cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed p-6 transition-all",
          dragging && !disabled && "border-primary bg-primary/5 scale-[1.02]",
          !dragging && !disabled && "border-muted-foreground/25 hover:border-primary/50 hover:bg-accent/50",
          disabled && "pointer-events-none opacity-50"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={onInputChange}
          disabled={disabled}
        />
        <div className={cn(
          "rounded-full bg-primary/10 p-4 transition-colors",
          dragging && "bg-primary/20"
        )}>
          <Upload className="size-8 text-primary" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium">
            {dragging ? "Drop files here" : "Click to upload or drag and drop"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {uploading ? "Uploading…" : "Support for multiple files"}
          </p>
        </div>
      </div>
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

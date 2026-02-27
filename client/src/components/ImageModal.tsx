import { useEffect, useState } from "react"
import { X, Download, ZoomIn, ZoomOut, RotateCw, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { FileRecord } from "@/types/files"
import { getFileUrl } from "@/api/files"
import { cn } from "@/lib/utils"

interface ImageModalProps {
  file: FileRecord | null
  open: boolean
  onClose: () => void
}

export function ImageModal({ file, open, onClose }: ImageModalProps) {
  const [url, setUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [zoom, setZoom] = useState(100)
  const [rotation, setRotation] = useState(0)

  useEffect(() => {
    if (!file || !open || !file.mimeType.startsWith("image/")) {
      setUrl(null)
      setZoom(100)
      setRotation(0)
      return
    }

    let cancelled = false
    setLoading(true)
    getFileUrl(file.id)
      .then((u) => {
        if (!cancelled) setUrl(u)
      })
      .catch(() => {
        if (!cancelled) setUrl(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [file?.id, open])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    if (open) {
      document.addEventListener("keydown", handleEscape)
      document.body.style.overflow = "hidden"
    }
    return () => {
      document.removeEventListener("keydown", handleEscape)
      document.body.style.overflow = ""
    }
  }, [open, onClose])

  if (!open || !file || !file.mimeType.startsWith("image/")) return null

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + 25, 300))
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - 25, 25))
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360)
  const handleDownload = () => {
    if (url) {
      const a = document.createElement("a")
      a.href = url
      a.download = file.name
      a.click()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-black/50 px-6 py-4">
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-semibold text-white">{file.name}</h3>
            <p className="text-sm text-white/60">
              {(file.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="shrink-0 text-white hover:bg-white/10"
          >
            <X className="size-5" />
          </Button>
        </div>

        {/* Image Container */}
        <div className="flex flex-1 items-center justify-center overflow-auto p-8">
          {loading && (
            <Loader2 className="size-12 animate-spin text-white/60" />
          )}
          {!loading && url && (
            <img
              src={url}
              alt={file.name}
              className={cn(
                "max-h-full max-w-full object-contain transition-transform duration-300",
                "shadow-2xl"
              )}
              style={{
                transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
              }}
            />
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-2 border-t border-white/10 bg-black/50 px-6 py-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={handleZoomOut}
            disabled={zoom <= 25}
            className="text-white hover:bg-white/10"
            title="Zoom out"
          >
            <ZoomOut className="size-5" />
          </Button>
          <span className="min-w-[4rem] text-center text-sm text-white/80">
            {zoom}%
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleZoomIn}
            disabled={zoom >= 300}
            className="text-white hover:bg-white/10"
            title="Zoom in"
          >
            <ZoomIn className="size-5" />
          </Button>
          <div className="mx-2 h-6 w-px bg-white/20" />
          <Button
            variant="ghost"
            size="icon"
            onClick={handleRotate}
            className="text-white hover:bg-white/10"
            title="Rotate"
          >
            <RotateCw className="size-5" />
          </Button>
          <div className="mx-2 h-6 w-px bg-white/20" />
          <Button
            variant="ghost"
            size="icon"
            onClick={handleDownload}
            className="text-white hover:bg-white/10"
            title="Download"
          >
            <Download className="size-5" />
          </Button>
        </div>
      </div>
    </div>
  )
}

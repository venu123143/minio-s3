import { File, FileText, Image, Video } from "lucide-react"
import { cn } from "@/lib/utils"

function getIconForMime(mimeType: string) {
  if (mimeType.startsWith("image/")) return Image
  if (mimeType.startsWith("video/")) return Video
  if (mimeType === "application/pdf") return FileText
  return File
}

interface FileTypeIconProps {
  mimeType: string
  className?: string
  size?: number
}

export function FileTypeIcon({ mimeType, className, size = 24 }: FileTypeIconProps) {
  const Icon = getIconForMime(mimeType)
  return <Icon className={cn("shrink-0 text-muted-foreground", className)} size={size} />
}

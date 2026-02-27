import { LayoutGrid, List } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FileTypeIcon } from "@/components/FileTypeIcon"
import type { FileRecord } from "@/types/files"
import { cn } from "@/lib/utils"

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

type ViewMode = "list" | "grid"

interface FileListViewProps {
  files: FileRecord[]
  selectedId: string | null
  onSelect: (file: FileRecord) => void
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
  loading?: boolean
  className?: string
}

export function FileListView({
  files,
  selectedId,
  onSelect,
  viewMode,
  onViewModeChange,
  loading = false,
  className,
}: FileListViewProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">
          {files.length} file{files.length !== 1 ? "s" : ""}
        </span>
        <div className="flex gap-1">
          <Button
            type="button"
            variant={viewMode === "list" ? "secondary" : "ghost"}
            size="icon-sm"
            onClick={() => onViewModeChange("list")}
            aria-label="List view"
          >
            <List className="size-4" />
          </Button>
          <Button
            type="button"
            variant={viewMode === "grid" ? "secondary" : "ghost"}
            size="icon-sm"
            onClick={() => onViewModeChange("grid")}
            aria-label="Grid view"
          >
            <LayoutGrid className="size-4" />
          </Button>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12 text-muted-foreground">
          Loading…
        </div>
      )}

      {!loading && files.length === 0 && (
        <div className="py-12 text-center text-sm text-muted-foreground">
          No files yet. Upload some to get started.
        </div>
      )}

      {!loading && files.length > 0 && viewMode === "list" && (
        <ul className="divide-y rounded-lg border">
          {files.map((file) => (
            <li key={file.id}>
              <button
                type="button"
                onClick={() => onSelect(file)}
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-accent/50",
                  selectedId === file.id && "bg-accent"
                )}
              >
                <FileTypeIcon mimeType={file.mimeType} size={20} />
                <span className="min-w-0 flex-1 truncate">{file.name}</span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatSize(file.size)}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {new Date(file.updatedAt).toLocaleDateString()}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {!loading && files.length > 0 && viewMode === "grid" && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {files.map((file) => (
            <li key={file.id}>
              <button
                type="button"
                onClick={() => onSelect(file)}
                className={cn(
                  "flex w-full flex-col items-center gap-2 rounded-lg border p-4 transition-colors hover:bg-accent/50",
                  selectedId === file.id && "border-primary bg-accent"
                )}
              >
                <FileTypeIcon mimeType={file.mimeType} size={32} />
                <span className="w-full truncate text-center text-sm">{file.name}</span>
                <span className="text-xs text-muted-foreground">{formatSize(file.size)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

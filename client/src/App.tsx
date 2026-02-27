import { useCallback, useEffect, useReducer } from "react"
import { FileUploadZone } from "@/components/FileUploadZone"
import { FileListView } from "@/components/FileListView"
import { FilePreview } from "@/components/FilePreview"
import { ImageModal } from "@/components/ImageModal"
import { ConfirmDialog } from "@/components/ConfirmDialog"
import type { FileRecord } from "@/types/files"
import { listFiles, uploadFile, updateFile, deleteFile } from "@/api/files"

type ViewMode = "list" | "grid"

interface AppState {
  files: FileRecord[]
  loading: boolean
  error: string | null
  viewMode: ViewMode
  selectedFile: FileRecord | null
  imageModalOpen: boolean
  deleteDialog: {
    open: boolean
    file: FileRecord | null
  }
}

type AppAction =
  | { type: "SET_FILES"; payload: FileRecord[] }
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "SET_VIEW_MODE"; payload: ViewMode }
  | { type: "SET_SELECTED_FILE"; payload: FileRecord | null }
  | { type: "TOGGLE_IMAGE_MODAL"; payload?: boolean }
  | { type: "OPEN_DELETE_DIALOG"; payload: FileRecord }
  | { type: "CLOSE_DELETE_DIALOG" }
  | { type: "FETCH_START" }
  | { type: "FETCH_SUCCESS"; payload: FileRecord[] }
  | { type: "FETCH_ERROR"; payload: string }

const initialState: AppState = {
  files: [],
  loading: true,
  error: null,
  viewMode: "grid",
  selectedFile: null,
  imageModalOpen: false,
  deleteDialog: {
    open: false,
    file: null,
  },
}

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case "SET_FILES":
      return { ...state, files: action.payload }
    case "SET_LOADING":
      return { ...state, loading: action.payload }
    case "SET_ERROR":
      return { ...state, error: action.payload }
    case "SET_VIEW_MODE":
      return { ...state, viewMode: action.payload }
    case "SET_SELECTED_FILE":
      return { ...state, selectedFile: action.payload }
    case "TOGGLE_IMAGE_MODAL":
      return { 
        ...state, 
        imageModalOpen: action.payload ?? !state.imageModalOpen 
      }
    case "OPEN_DELETE_DIALOG":
      return {
        ...state,
        deleteDialog: { open: true, file: action.payload },
      }
    case "CLOSE_DELETE_DIALOG":
      return {
        ...state,
        deleteDialog: { open: false, file: null },
      }
    case "FETCH_START":
      return { ...state, loading: true, error: null }
    case "FETCH_SUCCESS":
      return { ...state, loading: false, files: action.payload, error: null }
    case "FETCH_ERROR":
      return { ...state, loading: false, error: action.payload }
    default:
      return state
  }
}

function App() {
  const [state, dispatch] = useReducer(appReducer, initialState)

  const fetchList = useCallback(async () => {
    dispatch({ type: "FETCH_START" })
    try {
      const list = await listFiles()
      dispatch({ type: "FETCH_SUCCESS", payload: list })
    } catch (e) {
      dispatch({ 
        type: "FETCH_ERROR", 
        payload: e instanceof Error ? e.message : "Failed to load files" 
      })
    }
  }, [])

  useEffect(() => {
    fetchList()
  }, [fetchList])

  const handleUpload = useCallback(
    async (fileList: File[]) => {
      for (const file of fileList) {
        await uploadFile(file)
      }
      await fetchList()
    },
    [fetchList]
  )

  const handleReplace = useCallback(
    async (file: FileRecord, newFile: File) => {
      const updated = await updateFile(file.id, newFile)
      await fetchList()
      if (state.selectedFile?.id === file.id) {
        dispatch({ type: "SET_SELECTED_FILE", payload: updated })
      }
    },
    [fetchList, state.selectedFile?.id]
  )

  const handleDeleteClick = useCallback((file: FileRecord) => {
    dispatch({ type: "OPEN_DELETE_DIALOG", payload: file })
  }, [])

  const handleDeleteConfirm = useCallback(async () => {
    const file = state.deleteDialog.file
    if (!file) return

    await deleteFile(file.id)
    await fetchList()
    if (state.selectedFile?.id === file.id) {
      dispatch({ type: "SET_SELECTED_FILE", payload: null })
    }
  }, [fetchList, state.deleteDialog.file, state.selectedFile?.id])

  const handleFileSelect = useCallback((file: FileRecord) => {
    dispatch({ type: "SET_SELECTED_FILE", payload: file })
    if (file.mimeType.startsWith("image/")) {
      dispatch({ type: "TOGGLE_IMAGE_MODAL", payload: true })
    }
  }, [])

  const handleCloseModal = useCallback(() => {
    dispatch({ type: "TOGGLE_IMAGE_MODAL", payload: false })
  }, [])

  return (
    <div className="flex min-h-svh flex-col bg-gradient-to-br from-background via-background to-muted/20">
      <header className="border-b bg-background/80 backdrop-blur-sm px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            File Manager
          </h1>
          <div className="text-sm text-muted-foreground">
            {state.files.length} {state.files.length === 1 ? "file" : "files"}
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col gap-8 overflow-auto p-6 lg:flex-row lg:gap-10">
        <div className="flex min-w-0 flex-1 flex-col gap-8">
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-1 w-1 rounded-full bg-primary" />
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Upload Files
              </h2>
            </div>
            <FileUploadZone onUpload={handleUpload} />
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-1 w-1 rounded-full bg-primary" />
              <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Your Files
              </h2>
            </div>
            {state.error && (
              <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4">
                <p className="text-sm text-destructive" role="alert">
                  {state.error}
                </p>
              </div>
            )}
            <FileListView
              files={state.files}
              selectedId={state.selectedFile?.id ?? null}
              onSelect={handleFileSelect}
              viewMode={state.viewMode}
              onViewModeChange={(mode) => dispatch({ type: "SET_VIEW_MODE", payload: mode })}
              loading={state.loading}
            />
          </section>
        </div>

        <aside className="w-full space-y-4 border-t pt-6 lg:max-w-md lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
          <div className="flex items-center gap-2">
            <div className="h-1 w-1 rounded-full bg-primary" />
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Preview
            </h2>
          </div>
          <FilePreview
            file={state.selectedFile}
            onReplace={handleReplace}
            onDelete={handleDeleteClick}
          />
        </aside>
      </main>

      <ImageModal
        file={state.selectedFile}
        open={state.imageModalOpen}
        onClose={handleCloseModal}
      />

      <ConfirmDialog
        open={state.deleteDialog.open}
        onOpenChange={(open) => {
          if (!open) dispatch({ type: "CLOSE_DELETE_DIALOG" })
        }}
        title="Delete file"
        description={
          state.deleteDialog.file
            ? `Are you sure you want to delete "${state.deleteDialog.file.name}"? This action cannot be undone.`
            : ""
        }
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteConfirm}
        variant="destructive"
      />
    </div>
  )
}

export default App

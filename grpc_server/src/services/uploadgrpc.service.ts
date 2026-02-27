import type { UntypedHandleCall } from "@grpc/grpc-js";
import * as grpc from "@grpc/grpc-js";
import { type FileServiceServer } from "@/generated/upload";
import uploadService from "@/helpers/upload.service";

interface StreamState {
  fileName: string;
  mimeType: string;
  totalSize: number;
}

export class FileUploadGrpcService implements FileServiceServer {
  [key: string]: UntypedHandleCall;

  public uploadFile: FileServiceServer["uploadFile"] = (call, callback) => {
    const state: StreamState = {
      fileName: "",
      mimeType: "",
      totalSize: 0,
    };

    const fail = (code: grpc.status, message: string) => callback({ code, message }, null);
    uploadService.initializeStream(call, state, callback, fail);

  };
}

export default new FileUploadGrpcService();
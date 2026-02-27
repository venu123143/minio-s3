#!/bin/bash

OUT_DIR="src/generated"
PROTO_PATH="./proto"

mkdir -p ${OUT_DIR}

echo "Generating TypeScript from proto files..."

npx protoc \
  --proto_path=${PROTO_PATH} \
  --plugin="protoc-gen-ts_proto=.\\node_modules\\.bin\\protoc-gen-ts_proto.cmd" \
  --ts_proto_out=${OUT_DIR} \
  --ts_proto_opt=outputServices=grpc-js \
  --ts_proto_opt=env=node \
  --ts_proto_opt=useOptionals=messages \
  --ts_proto_opt=esModuleInterop=true \
  --ts_proto_opt=snakeToCamel=false \
  ${PROTO_PATH}/**/*.proto

echo "Proto files compiled successfully to TypeScript!"
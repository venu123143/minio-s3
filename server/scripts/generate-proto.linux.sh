#!/bin/bash

OUT_DIR="./src/generated"
PROTO_PATH="./proto"

# Create directories if they don't exist
mkdir -p ${OUT_DIR}

echo "Generating TypeScript from proto files..."

# Use npx so the plugin resolves from node_modules/.bin
npx protoc \
  --proto_path=${PROTO_PATH} \
  --plugin=protoc-gen-ts_proto=$(npx -y which protoc-gen-ts_proto) \
  --ts_proto_out=${OUT_DIR} \
  --ts_proto_opt=outputServices=grpc-js \
  --ts_proto_opt=env=node \
  --ts_proto_opt=useOptionals=messages \
  --ts_proto_opt=esModuleInterop=true \
  --ts_proto_opt=snakeToCamel=false \
  ${PROTO_PATH}/*.proto

echo "Proto files compiled successfully to TypeScript!"

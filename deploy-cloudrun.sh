#!/usr/bin/env bash
set -euo pipefail

SERVICE="${1:-bidflip}"
REGION="${2:-europe-west1}"

gcloud run deploy "$SERVICE" \
  --source . \
  --region "$REGION" \
  --allow-unauthenticated \
  --min-instances 0 \
  --max-instances 1 \
  --concurrency 80 \
  --timeout 3600 \
  --memory 256Mi \
  --cpu 1 \
  --session-affinity

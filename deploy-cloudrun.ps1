param(
  [string]$ProjectId = "",
  [string]$Service = "bidflip",
  [string]$Region = "europe-west1"
)

if (-not (Get-Command gcloud -ErrorAction SilentlyContinue)) {
  Write-Error "gcloud CLI not found. Install it from https://cloud.google.com/sdk/docs/install or deploy directly from GitHub in the Google Cloud Console."
  exit 1
}

if ($ProjectId) {
  gcloud config set project $ProjectId
}

gcloud run deploy $Service `
  --source . `
  --region $Region `
  --allow-unauthenticated `
  --min-instances 0 `
  --max-instances 1 `
  --concurrency 80 `
  --timeout 3600 `
  --memory 256Mi `
  --cpu 1 `
  --session-affinity

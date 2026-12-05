#!/usr/bin/env bash
set -euo pipefail

endpoint=http://127.0.0.1:4566
if ! status=$(curl --noproxy '*' --fail --silent --show-error --max-time 5 \
  --output /dev/null --write-out '%{http_code}' "$endpoint/_localstack/health") ||
  [[ "$status" != 200 ]]; then
  printf 'LocalStack gateway is not ready at %s. Check that the emulator is running.\n' \
    "$endpoint" >&2
  exit 1
fi

unset AWS_PROFILE AWS_DEFAULT_PROFILE AWS_SESSION_TOKEN AWS_SECURITY_TOKEN
export AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test AWS_MAX_ATTEMPTS=1

# Keep the LocalStack request off any configured HTTP proxy.
proxy_exclusions="${no_proxy:-${NO_PROXY:-}}"
export no_proxy="${proxy_exclusions:+${proxy_exclusions},}127.0.0.1"
export NO_PROXY="$no_proxy"

response=$(aws --region us-east-1 --endpoint-url "$endpoint" --no-cli-pager \
  --cli-connect-timeout 5 --cli-read-timeout 5 --output json s3api list-buckets)

# The AWS CLI can exit successfully for HTTP 200 responses without S3 data.
if ! node -e '
  try {
    const response = JSON.parse(require("node:fs").readFileSync(0, "utf8"));
    process.exitCode = Array.isArray(response?.Buckets) ? 0 : 1;
  } catch {
    process.exitCode = 1;
  }
' <<< "$response"; then
  printf 'LocalStack S3 returned an invalid ListBuckets response at %s.\n' "$endpoint" >&2
  exit 1
fi

printf '%s\n' "$response"

#!/usr/bin/env bash
set -euo pipefail

unset AWS_PROFILE AWS_DEFAULT_PROFILE AWS_SESSION_TOKEN AWS_SECURITY_TOKEN
export AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test AWS_MAX_ATTEMPTS=1

# Keep the LocalStack request off any configured HTTP proxy.
proxy_exclusions="${no_proxy:-${NO_PROXY:-}}"
export no_proxy="${proxy_exclusions:+${proxy_exclusions},}127.0.0.1"
export NO_PROXY="$no_proxy"

aws --region us-east-1 --endpoint-url http://127.0.0.1:4566 --no-cli-pager \
  --cli-connect-timeout 5 --cli-read-timeout 5 s3api list-buckets

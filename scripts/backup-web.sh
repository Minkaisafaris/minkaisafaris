#!/usr/bin/env bash
# Website backup: a dated snapshot of the source plus a record of what is live on
# Cloudflare Pages, copied to R2 under web/YYYY/MM/DD/.
#
#   minkai-web-<commit>.tar.gz   the source at this commit (git archive: tracked files only)
#   deployment.json              the Pages project's live production deployment (id, url, commit, time)
#   SHA256SUMS                   checksums of the two files above
#
# Needs: R2_ACCOUNT_ID R2_BUCKET R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY CF_API_TOKEN CF_PAGES_PROJECT
# Optional (tests): CF_API_BASE, AWS_BIN, BACKUP_DATE (YYYY-MM-DD)
set -euo pipefail

for v in R2_ACCOUNT_ID R2_BUCKET R2_ACCESS_KEY_ID R2_SECRET_ACCESS_KEY CF_API_TOKEN CF_PAGES_PROJECT; do
  [ -n "${!v:-}" ] || { echo "backup-web: missing $v" >&2; exit 1; }
done
AWS_BIN="${AWS_BIN:-aws}"
CF_API_BASE="${CF_API_BASE:-https://api.cloudflare.com/client/v4}"
DAY="${BACKUP_DATE:-$(date -u +%F)}"
PREFIX="web/${DAY//-//}"
COMMIT="$(git rev-parse --short=12 HEAD)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

ARCHIVE="minkai-web-${COMMIT}.tar.gz"
git archive --format=tar.gz --prefix=minkai-web/ -o "$WORK/$ARCHIVE" HEAD
[ -s "$WORK/$ARCHIVE" ] || { echo "backup-web: archive is empty" >&2; exit 1; }
# Read the listing once (grep -q on a pipe would SIGPIPE tar and trip pipefail).
LISTING="$(tar -tzf "$WORK/$ARCHIVE")"
# A source backup with no site in it is worthless: check the files that matter are inside.
grep -qx 'minkai-web/package.json' <<<"$LISTING" || { echo "backup-web: package.json missing from archive" >&2; exit 1; }
grep -q '^minkai-web/src/' <<<"$LISTING" || { echo "backup-web: src/ missing from archive" >&2; exit 1; }
# Secrets must never ride along in a backup (.env.example is fine).
if grep -E '(^|/)\.env($|\.)' <<<"$LISTING" | grep -qv '\.env\.example$'; then
  echo "backup-web: an .env file is tracked in git. Refusing to back it up." >&2; exit 1
fi

# What is live right now (so a bad deploy can be rolled back to a known id).
RESP="$(curl --fail --silent --show-error --max-time 30 \
  -H "Authorization: Bearer ${CF_API_TOKEN}" \
  "${CF_API_BASE}/accounts/${R2_ACCOUNT_ID}/pages/projects/${CF_PAGES_PROJECT}")"
echo "$RESP" | jq -e '.success == true' >/dev/null || { echo "backup-web: Cloudflare API did not return success" >&2; exit 1; }
echo "$RESP" | jq --arg at "$(date -u +%FT%TZ)" --arg commit "$(git rev-parse HEAD)" '{
  backedUpAt: $at,
  gitCommit: $commit,
  project: .result.name,
  productionUrl: ("https://" + (.result.subdomain // "")),
  domains: .result.domains,
  liveDeployment: {
    id: .result.canonical_deployment.id,
    url: .result.canonical_deployment.url,
    createdOn: .result.canonical_deployment.created_on,
    environment: .result.canonical_deployment.environment,
    sourceCommit: .result.canonical_deployment.deployment_trigger.metadata.commit_hash
  }
}' > "$WORK/deployment.json"
jq -e '.liveDeployment.id != null' "$WORK/deployment.json" >/dev/null || { echo "backup-web: no live deployment id found" >&2; exit 1; }

( cd "$WORK" && sha256sum "$ARCHIVE" deployment.json > SHA256SUMS )

export AWS_ACCESS_KEY_ID="$R2_ACCESS_KEY_ID" AWS_SECRET_ACCESS_KEY="$R2_SECRET_ACCESS_KEY" AWS_DEFAULT_REGION=auto
ENDPOINT="https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com"
for f in "$ARCHIVE" deployment.json SHA256SUMS; do
  "$AWS_BIN" s3 cp "$WORK/$f" "s3://${R2_BUCKET}/${PREFIX}/${f}" --endpoint-url "$ENDPOINT" --only-show-errors
  # Verify the object landed at the size we sent.
  want="$(wc -c < "$WORK/$f" | tr -d ' ')"
  got="$("$AWS_BIN" s3api head-object --bucket "$R2_BUCKET" --key "${PREFIX}/${f}" --endpoint-url "$ENDPOINT" --query ContentLength --output text)"
  [ "$want" = "$got" ] || { echo "backup-web: $f uploaded as $got bytes, expected $want" >&2; exit 1; }
done
echo "Website backup OK: ${PREFIX}/ (${ARCHIVE}, live deployment $(jq -r .liveDeployment.id "$WORK/deployment.json"))"

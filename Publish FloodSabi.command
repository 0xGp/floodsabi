#!/bin/bash
# Double-click on a Mac to publish FloodSabi: the code goes to a PUBLIC GitHub
# repository and the app goes live on Vercel. Run it again to publish changes.
OWNER="0xGp"
NAME="floodsabi"
cd "$(dirname "$0")" || exit 1
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh" >/dev/null 2>&1
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:$HOME/.homebrew/bin:$HOME/.local/bin"
stop() { echo; echo "STOPPED: $1"; read -r -p "Press Return to close."; exit 1; }
low() { printf '%s' "$1" | tr '[:upper:]' '[:lower:]'; }

node -e 'process.exit(+process.versions.node.split(".")[0] >= 20 ? 0 : 1)' 2>/dev/null || stop "This needs Node.js 20 or newer. Get it from https://nodejs.org, then try again."
command -v git >/dev/null || stop "Git is missing. Run this in Terminal, then try again: xcode-select --install"
if ! command -v gh >/dev/null; then
  command -v brew >/dev/null || stop "This needs GitHub's own tool. Install it from https://cli.github.com, then try again."
  read -r -p "This needs GitHub's own tool (gh). Install it now with Homebrew? [y/N] " yes
  [ "$(low "$yes")" = y ] && brew install gh || stop "Nothing was published."
fi

echo "STEP 1 of 2: GitHub"
me() { gh api user --jq .login 2>/dev/null; }
[ "$(low "$(me)")" = "$(low "$OWNER")" ] || gh auth switch -h github.com -u "$OWNER" >/dev/null 2>&1
if [ "$(low "$(me)")" != "$(low "$OWNER")" ]; then
  echo "Sign in to GitHub as $OWNER in the browser page that opens."
  gh auth login -h github.com -p https --web --skip-ssh-key -s workflow || stop "GitHub sign-in did not finish. Nothing was published."
fi
[ "$(low "$(me)")" = "$(low "$OWNER")" ] || stop "You are signed in to GitHub as $(me), not $OWNER. Nothing was published."
if ! gh auth status -h github.com 2>&1 | grep -q "workflow"; then
  echo "GitHub needs one more approval, so the automatic checks can be uploaded."
  gh auth refresh -h github.com -s workflow || stop "GitHub approval did not finish. Nothing was published."
fi
gh repo view "$OWNER/$NAME" >/dev/null 2>&1 || gh repo create "$OWNER/$NAME" --public --description "Flood risk, flood reports and warnings for communities across Nigeria. Built for Zura Hack 2026." || stop "GitHub could not create the repository."

URL="https://github.com/$OWNER/$NAME.git"
MAIL="$(gh api user --jq '"\(.id)+\(.login)@users.noreply.github.com"')"
g() { git -c credential.helper= -c credential.helper='!gh auth git-credential' -c user.name="$OWNER" -c user.email="$MAIL" "$@"; }
[ -d .git ] || git init -q -b main
git remote get-url origin >/dev/null 2>&1 && git remote set-url origin "$URL" || git remote add origin "$URL"
git add -A
git diff --cached --quiet || g commit -q -m "Update FloodSabi" -m "Co-Authored-By: Claude <noreply@anthropic.com>"
# GitHub adds river records by itself, so bring those in before uploading.
if g ls-remote --exit-code origin main >/dev/null 2>&1; then
  g pull -q --rebase origin main || stop "The online code has changes that clash with yours. Nothing new was published."
fi
g push -q -u origin main || stop "The GitHub upload failed. Check your internet and try again."
grep -q lokoja public/data/baselines.json || gh workflow run river-records.yml -R "$OWNER/$NAME" >/dev/null 2>&1
echo "Code is online: https://github.com/$OWNER/$NAME"

echo
echo "STEP 2 of 2: Vercel"
vc() { npx --yes vercel@69.2.0 "$@"; }
vc whoami >/dev/null 2>&1 || vc login || stop "Vercel sign-in did not finish. The code is on GitHub, but the app is not live."
WHO="$(vc whoami 2>/dev/null | tail -1)"
read -r -p "Put the app on Vercel as \"$WHO\"? Type y, or n to use another account. [y/n] " yes
if [ "$(low "$yes")" != y ]; then
  vc logout >/dev/null 2>&1
  vc login || stop "Vercel sign-in did not finish. The code is on GitHub, but the app is not live."
fi
if [ ! -f .vercel/project.json ]; then
  vc project add "$NAME" >/dev/null 2>&1 # does nothing if it is already there
  vc link --yes --project "$NAME" || stop "Vercel could not set up the project."
fi
if ! vc env ls production 2>&1 | grep -q BLOB_; then
  echo "Creating private storage for flood reports..."
  vc blob create-store "$NAME-reports" --access private --yes || echo "Storage was not created. The app will work, but shared reports will not, until you run this again."
fi
# Vercel gets a clean copy of exactly what is on GitHub.
OUT="$(mktemp -d)"
git archive HEAD | tar -x -C "$OUT" && cp -R .vercel "$OUT/"
DEPLOY="$(cd "$OUT" && vc deploy --prod --yes | grep -oE 'https://[a-zA-Z0-9.-]+' | tail -1)"
[ -n "$DEPLOY" ] || stop "Vercel could not publish the app. The message above says why."
LIVE="$(cd "$OUT" && vc inspect "$DEPLOY" --json 2>/dev/null | grep -oE '[a-zA-Z0-9-]+\.vercel\.app' | awk '{ print length, $0 }' | sort -n | head -1 | cut -d' ' -f2)"
LIVE="https://${LIVE:-${DEPLOY#https://}}"
gh repo edit "$OWNER/$NAME" --homepage "$LIVE" >/dev/null 2>&1

echo
echo "DONE"
echo "Code: https://github.com/$OWNER/$NAME"
echo "Live: $LIVE"
open "$LIVE"
read -r -p "Press Return to close."

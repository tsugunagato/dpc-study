#!/bin/sh
# 禁止語チェックの git フックを入れる（docs/brushup.md の「禁止語チェック」）
# 禁止語は .git/info/denylist に1行1語で書く。このファイルはコミットされない
set -e
root=$(git rev-parse --show-toplevel)
hooks="$root/.git/hooks"
deny="$root/.git/info/denylist"
[ -f "$deny" ] || { mkdir -p "$root/.git/info"; : > "$deny"; echo "禁止語の一覧を作りました: .git/info/denylist（1行1語で書いてください）"; }

cat > "$hooks/pre-commit" <<'EOF'
#!/bin/sh
# 追加・変更した行に禁止語があればコミットを止める
deny="$(git rev-parse --show-toplevel)/.git/info/denylist"
[ -s "$deny" ] || exit 0
hits=$(git diff --cached -U0 --no-color | grep '^+' | grep -v '^+++' | grep -i -F -f "$deny" || true)
names=$(git diff --cached --name-only | grep -i -F -f "$deny" || true)
if [ -n "$hits$names" ]; then
  echo "禁止語が含まれているため、コミットを止めました（.git/info/denylist）:" >&2
  [ -n "$names" ] && echo "$names" >&2
  [ -n "$hits" ] && echo "$hits" | cut -c1-160 >&2
  exit 1
fi
EOF

cat > "$hooks/commit-msg" <<'EOF'
#!/bin/sh
# コミットメッセージに禁止語があれば止める
deny="$(git rev-parse --show-toplevel)/.git/info/denylist"
[ -s "$deny" ] || exit 0
if grep -v '^#' "$1" | grep -q -i -F -f "$deny"; then
  echo "コミットメッセージに禁止語が含まれているため、止めました（.git/info/denylist）" >&2
  exit 1
fi
EOF

chmod +x "$hooks/pre-commit" "$hooks/commit-msg"
echo "禁止語チェックのフックを入れました"

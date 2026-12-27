#!/bin/bash
# Fetches the programs tests/stack/stack.mjs runs, into .stack/bin: Supabase
# Auth, PostgREST and Supabase Storage, from their own GitHub releases, at
# fixed versions. Linux on x86-64. Postgres 16 comes from the system
# (apt-get install postgresql-16).
set -euo pipefail
cd "$(dirname "$0")/../.."
bin=.stack/bin
mkdir -p "$bin/auth" "$bin/storage"

get() { # url file sha256
  curl -fsSL "$1" -o "$bin/$2"
  echo "$3  $bin/$2" | sha256sum -c --quiet
}

get https://github.com/supabase/auth/releases/download/v2.189.0/auth-v2.189.0-x86.tar.gz \
  auth.tar.gz 5d077774a7e0614d39d17e67b31dc4e39895af9b20fd42a282c97b8f4d4b1db4
tar -xzf "$bin/auth.tar.gz" -C "$bin/auth"

get https://github.com/PostgREST/postgrest/releases/download/v13.0.7/postgrest-v13.0.7-linux-static-x86-64.tar.xz \
  postgrest.tar.xz 4153f81ccc40e7b735edc89cd84b49da25ba27eb37d57c7f6a82c9005a0b762b
tar -xJf "$bin/postgrest.tar.xz" -C "$bin"

get https://github.com/supabase/storage/archive/refs/tags/v1.29.0.tar.gz \
  storage.tar.gz 83859c711e9db7bf6f3234c78d77507ac2b5e843ba7dcf99b806f185c66b5707
tar -xzf "$bin/storage.tar.gz" -C "$bin/storage" --strip-components=1
(cd "$bin/storage" && npm ci --ignore-scripts --no-audit --no-fund && npm run build)

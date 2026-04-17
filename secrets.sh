#!/usr/bin/env bash
# Gestao de secrets via dotenvx
# Uso:
#   ./secrets.sh decrypt [environment]  — decripta .env.{env} -> .env
#   ./secrets.sh encrypt [environment]  — encripta .env -> .env.{env}

set -euo pipefail

ACTION="${1:-decrypt}"
ENV="${2:-development}"
ENV_FILE=".env.${ENV}"

case "$ACTION" in
  decrypt)
    if [ ! -f "$ENV_FILE" ]; then
      echo "Erro: $ENV_FILE nao encontrado." >&2
      exit 1
    fi
    npx dotenvx decrypt -f "$ENV_FILE" --stdout | grep -v '^#DOTENV' > .env
    echo "Decriptado: $ENV_FILE -> .env"
    ;;
  encrypt)
    if [ ! -f ".env" ]; then
      echo "Erro: .env nao encontrado. Crie a partir de .env.example." >&2
      exit 1
    fi
    if [ ! -f "$ENV_FILE" ]; then
      npx dotenvx encrypt -f .env --stdout > "$ENV_FILE"
    else
      # Preserva o keypair existente ao re-encriptar
      PUBKEY=$(grep '^DOTENV_PUBLIC_KEY=' "$ENV_FILE" | head -1 || true)
      npx dotenvx encrypt -f .env --stdout > "$ENV_FILE"
      if [ -n "$PUBKEY" ]; then
        # Keypair preservado automaticamente pelo dotenvx quando .env.keys existe
        :
      fi
    fi
    echo "Encriptado: .env -> $ENV_FILE"
    ;;
  *)
    echo "Uso: $0 [decrypt|encrypt] [development|staging|production]" >&2
    exit 1
    ;;
esac

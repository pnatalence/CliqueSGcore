#!/bin/bash
set -euo pipefail

# ==============================================================================
# CLIQUE SG — CRIAÇÃO AUTOMÁTICA DO PAPEL DE APLICAÇÃO SEM PRIVILÉGIOS
# Executado automaticamente pelo PostgreSQL em /docker-entrypoint-initdb.d
# no primeiro arranque com volume vazio.
#
# REGRA OBRIGATÓRIA: A aplicação nunca se liga como superutilizador.
# O papel clique_app possui LOGIN, NOSUPERUSER e NOBYPASSRLS para que as
# políticas Row-Level Security (RLS) sejam rigorosamente aplicadas.
# ==============================================================================

APP_PASSWORD="${POSTGRES_APP_PASSWORD:-clique_app_dev_password}"

psql -v ON_ERROR_STOP=1 \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" \
  -v app_pass="$APP_PASSWORD" <<-'EOSQL'
    SELECT format(
      'CREATE ROLE clique_app WITH LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE PASSWORD %L',
      :'app_pass'
    )
    WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'clique_app') \gexec

    SELECT format(
      'ALTER ROLE clique_app WITH LOGIN NOSUPERUSER NOBYPASSRLS NOCREATEDB NOCREATEROLE PASSWORD %L',
      :'app_pass'
    ) \gexec

    GRANT USAGE ON SCHEMA public TO clique_app;
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO clique_app;
    GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO clique_app;

    -- Garante que tabelas e sequências criadas futuramente pelas migrações do proprietário
    -- fiquem automaticamente acessíveis (DML apenas, sem DDL) para clique_app.
    ALTER DEFAULT PRIVILEGES IN SCHEMA public
      GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO clique_app;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public
      GRANT USAGE, SELECT ON SEQUENCES TO clique_app;
EOSQL

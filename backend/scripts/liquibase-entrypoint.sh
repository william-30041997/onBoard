#!/bin/sh
# Entrypoint script for Liquibase container
# Reads environment variables and runs liquibase update

liquibase \
  --url="${LIQUIBASE_URL}" \
  --changeLogFile="${LIQUIBASE_CHANGELOG}" \
  --username="${LIQUIBASE_USERNAME}" \
  --password="${LIQUIBASE_PASSWORD}" \
  update

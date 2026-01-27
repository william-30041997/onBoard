# Migrações (Liquibase)

O schema do banco é **gerenciado apenas pelo Liquibase**. O app não cria nem altera tabelas na subida.

## Docker

O `docker-compose` sobe, nesta ordem: `db` → `liquibase` (roda migrações e encerra) → `backend`.  
Não é preciso rodar migrações à mão.

## Desenvolvimento local

1. Banco rodando (ex.: `docker-compose up -d db`).
2. Rodar migrações: `make db-migrate` (requer Liquibase em `~/tools/liquibase`).
3. Subir o app: `make run`.

## Erro `column lists.user_id does not exist`

Significa que a tabela `lists` está sem a coluna `user_id` (schema antigo). Isso pode ocorrer se:

- Só o changeset inicial do Liquibase foi aplicado, ou
- O banco foi criado/alterado por outro meio (ex.: `create_all` antigo).

**Como corrigir:**

1. **Com Make (local)**  
   Na pasta `backend`:
   ```bash
   make db-reset
   make db-migrate
   make run
   ```

2. **Com Docker**  
   Recriar o volume do Postgres e subir de novo:
   ```bash
   docker-compose down -v
   docker-compose up -d
   ```

Isso reseta o banco, aplica todas as migrações (incluindo `user_id` em `lists`) e deixa o schema alinhado com os models.

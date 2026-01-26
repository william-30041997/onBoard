.PHONY: Ajuda na configuração e execução do projeto

VENV := venv
PYTHON := $(VENV)/bin/python
PIP := $(VENV)/bin/pip

help:
	@echo "TODO List Backend - Comandos disponíveis"
	@echo ""
	@echo "Setup & Installation:"
	@echo "  make venv          - Criar ambiente virtual"
	@echo "  make install       - Instalar dependências no ambiente virtual"
	@echo "  make dev           - Configurar ambiente de desenvolvimento (venv + install + .env)"
	@echo ""
	@echo "Running:"
	@echo "  make run           - Executar aplicação localmente"
	@echo "  make docker-build  - Build Docker image"
	@echo "  make docker-up     - Iniciar serviços com Docker Compose"
	@echo "  make docker-down   - Parar serviços com Docker Compose"
	@echo ""
	@echo "Database:"
	@echo "  make db-init       - Inicializar banco de dados"
	@echo "  make db-migrate    - Executar migrações do Liquibase"
	@echo "  make db-reset      - Resetar banco de dados (remover todas as tabelas)"
	@echo ""
	@echo "Testing & Code Quality:"
	@echo "  make test          - Executar testes"
	@echo "  make lint          - Executar linters"
	@echo "  make format        - Formatar código com Black"
	@echo ""
	@echo "Utilities:"
	@echo "  make clean         - Remover artefatos de build"

venv:
	python3.11 -m venv $(VENV)
	$(PIP) install --upgrade pip setuptools wheel

install: venv
	$(PIP) install quart sqlalchemy pydantic psycopg2-binary python-dotenv pytest pytest-asyncio

dev: install
	if [ ! -f .env ]; then cp .env.example .env; fi
	@echo "✓ Ambiente de desenvolvimento pronto"
	@echo "Para executar a aplicação: make run"

run:
	$(PYTHON) -m quart --app app.main:create_app run --host 0.0.0.0 --port 8000

test:
	$(PYTHON) -m pytest -v

lint:
	$(PYTHON) -m flake8 app routes models schemas config 2>/dev/null || echo "flake8 not installed"

format:
	$(PYTHON) -m black app routes models schemas config 2>/dev/null || echo "black not installed"

clean:
	find . -type f -name '*.pyc' -delete
	find . -type d -name '__pycache__' -delete
	find . -type d -name '*.egg-info' -exec rm -rf {} +
	rm -rf build/ dist/

docker-build:
	docker build -t todo-back:latest .

docker-up:
	docker compose up --build

docker-down:
	docker compose down

db-init:
	@echo "O banco de dados será inicializado automaticamente no início da aplicação"

db-migrate:
	$(PYTHON) scripts/migrate.py

db-reset:
	$(PYTHON) scripts/reset_db.py

.DEFAULT_GOAL := help

.PHONY: help install dev run test clean docker-build docker-up docker-down venv

VENV := venv
PYTHON := $(VENV)/bin/python
PIP := $(VENV)/bin/pip

help:
	@echo "TODO List Backend - Available Commands"
	@echo ""
	@echo "Setup & Installation:"
	@echo "  make venv          - Create virtual environment"
	@echo "  make install       - Install dependencies in virtual environment"
	@echo "  make dev           - Setup development environment (venv + install + .env)"
	@echo ""
	@echo "Running:"
	@echo "  make run           - Run application locally"
	@echo "  make docker-build  - Build Docker image"
	@echo "  make docker-up     - Start services with Docker Compose"
	@echo "  make docker-down   - Stop Docker services"
	@echo ""
	@echo "Database:"
	@echo "  make db-init       - Initialize database"
	@echo "  make db-migrate    - Run Liquibase migrations"
	@echo "  make db-reset      - Reset database (remove all tables)"
	@echo ""
	@echo "Testing & Code Quality:"
	@echo "  make test          - Run tests"
	@echo "  make lint          - Run linters"
	@echo "  make format        - Format code with Black"
	@echo ""
	@echo "Utilities:"
	@echo "  make clean         - Remove build artifacts"

venv:
	python3.11 -m venv $(VENV)
	$(PIP) install --upgrade pip setuptools wheel

install: venv
	$(PIP) install quart sqlalchemy pydantic psycopg2-binary python-dotenv pytest pytest-asyncio

dev: install
	if [ ! -f .env ]; then cp .env.example .env; fi
	@echo "✓ Development environment ready"
	@echo "To run the app: make run"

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
	@echo "Database will be initialized automatically on app startup"

db-migrate:
	$(PYTHON) scripts/migrate.py

db-reset:
	$(PYTHON) scripts/reset_db.py

.DEFAULT_GOAL := help

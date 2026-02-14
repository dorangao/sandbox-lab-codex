.PHONY: install test test-api test-web build-images up down logs health sandbox-egress-check sandbox-network-log

install:
	pip install --break-system-packages -r api/requirements.txt
	python3 api/scripts/vendorize.py
	cd web && npm install

test: test-api test-web

test-api:
	cd api && PYTHONPATH=. pytest -q tests

test-web:
	cd web && npm run check

build-images:
	docker compose build

up:
	docker compose up -d

down:
	docker compose down -v

logs:
	docker compose logs --tail=200

health:
	curl -sS http://localhost:8000/health

sandbox-egress-check:
	docker compose exec api python -c "import urllib.request; urllib.request.urlopen('https://example.com', timeout=10)" 2>&1 | tee sandbox-network.log || true

sandbox-network-log:
	cat sandbox-network.log | grep -E 'Network is unreachable|URLError' || true

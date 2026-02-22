install:
	pnpm install

infra-up:
	docker compose up -d postgres redis minio

infra-down:
	docker compose down

dev:
	pnpm dev

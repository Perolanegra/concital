# Imagem de produção da API, construída a partir da raiz do repositório (a semente mora no app).
FROM golang:1.27-alpine AS build
WORKDIR /src
COPY api/go.mod api/go.sum ./
RUN go mod download
COPY api/ ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/ ./cmd/api ./cmd/migrate ./cmd/seed

FROM gcr.io/distroless/static-debian12:nonroot
WORKDIR /app
COPY --from=build /out/ ./
COPY app/public/catalogo/salvador.json ./
EXPOSE 8080
ENTRYPOINT ["/app/api"]

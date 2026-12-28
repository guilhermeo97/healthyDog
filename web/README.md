# Front-end do HealthyDog

React, TypeScript e Vite.

## Rodar

Requer Node 22 e a API rodando na porta 3000, com as rotas `POST /login`, `POST /logout` e `GET /me`.

```sh
cd web
npm install
npm run dev
```

Abra http://localhost:5173. Se a API estiver em outro endereço, copie `.env.example` para `.env` e ajuste `API_URL`.

| Comando | O que faz |
| --- | --- |
| `npm run build` | Verifica os tipos e gera `dist/` |
| `npm test` | Roda os testes |
| `npm run lint` | Roda o oxlint |

## Como falar com a API

Use `api`, de `src/api/client.ts`. Os caminhos são os mesmos da API, e o cliente acrescenta o prefixo `/api`, que o proxy do Vite remove. Em produção, o servidor que publicar o front-end precisa fazer o mesmo repasse, porque a API não tem CORS.

- Toda falha vira um `ApiError`, com `status` e `messages`.
- Para buscar um registro, use `api.getById("/guidedog", id)`. A API responde 200 com `[]` quando ele não existe, e essa função transforma isso em um `ApiError` 404.
- Uma resposta 401 encerra a sessão e leva ao login.

## Novas telas

Adicione a rota em `src/App.tsx`, dentro de `AppLayout`, para exigir login. `useCurrentUser()` devolve quem está logado, com o perfil em `acessType`.

# HealthyDog

## Objetivo

Gerenciar vacinais, vermífogos, antiparasitários e consultas dos cães-guia através de um sistema web que armazena esses dados e avisa quando algo está vencendo.

## Público-alvo

Usuários de cão guia, família socializadora e escola de treinamento do cão

## Primeiro acesso

1. Copie `.env.example` para `.env` e preencha os valores. `JWT_SECRET` é obrigatório: sem ele a API não inicia.
2. Aplique as migrações com `npm run migrate:up`.
3. Crie o primeiro admin com `npm run create-admin`. O comando pede os dados no terminal e só funciona enquanto não houver um admin ativo.
4. Entre com `POST /login`, consulte o usuário logado em `GET /me` e saia com `POST /logout`.

## Perfis de acesso

| Perfil | Acesso |
| --- | --- |
| `admin` | Tudo |
| `school_user` | Gerencia a própria escola: dados, usuários (exceto admins), cães, transferências, medicações e consultas |
| `volunteer_user` e `guide_dog_user` | Veem a própria escola, o próprio cadastro e o cão ligado a eles; editam seus dados de contato e senha; registram e editam medicações e consultas desse cão, sem excluir |

Uma ação fora do perfil recebe status 403.

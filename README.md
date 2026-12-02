# Course Management — Teste Prático XPTO Tecnologia

Desenvolvido por **SEU NOME AQUI**

Sistema de gerenciamento de cursos online (cursos → módulos → conteúdos, com usuários).

**Stack:** Node.js + Express · React (Vite) · PostgreSQL · Knex (migrations/seeds) · Docker · Swagger/OpenAPI · Postman

## 1. Colocar seu nome

```bash
./set-name.sh "Seu Nome Completo"
```
Substitui o texto `SEU NOME AQUI` em todo o projeto (rodapé do site, Swagger, Postman, package.json e este README).

## 2. Rodar com Docker (recomendado)

```bash
docker compose up --build
```

| Serviço | URL |
|---|---|
| Frontend | http://localhost:8080 |
| API | http://localhost:3000/api |
| Swagger | http://localhost:3000/api-docs |

As migrations rodam automaticamente e o banco é populado (seeds) na primeira subida.

## 3. Rodar sem Docker (desenvolvimento)

```bash
# banco (Postgres local ou só o container do banco)
docker compose up db -d

# backend
cd backend && cp .env.example .env && npm install && npm run dev

# frontend (outro terminal)
cd frontend && npm install && npm run dev      # http://localhost:5173
```

Comandos úteis no backend: `npm run migrate`, `npm run rollback`, `npm run seed`.

## 4. Estrutura

```
backend/migrations   -> tabelas (Knex)
backend/seeds        -> 5 usuários, 5 cursos, 10 módulos, 38 conteúdos
backend/sql          -> reports.sql (queries SQL 01..05)
backend/src          -> API (rotas, CRUD, relatórios, swagger)
frontend/src         -> telas React (CRUD + relatórios)
docs/DER.md          -> diagrama entidade-relacionamento (Mermaid)
postman/             -> collection do Postman
```

## 5. DER

Veja [docs/DER.md](docs/DER.md) (renderiza automaticamente no GitHub/GitLab).
Tabelas: `users`, `courses`, `modules`, `contents` + tabela extra `content_views`.
`courses` e `modules` possuem `user_id` (FK) indicando quem inseriu o registro.

## 6. Seeds

- Curso 1: 5 módulos × 3 conteúdos · Curso 2: 3 módulos × 5 conteúdos · Curso 3: 2 módulos × 4 conteúdos
- Cursos 4 e 5 (1 módulo × 2 conteúdos) para completar 5 registros na tabela de cursos
- 5 usuários e 5 registros em `content_views`

## 7. Relatórios (SQL)

Todas as queries estão em `backend/sql/reports.sql` e são expostas na API e na tela **Reports**:

| Relatório | Endpoint |
|---|---|
| SQL 01 – usuários com mais cursos | `GET /api/reports/users-with-most-courses` |
| SQL 02 – curso com mais conteúdos | `GET /api/reports/course-with-most-contents` |
| SQL 03 – cursos com total de módulos e conteúdos | `GET /api/reports/courses-summary` |
| SQL 04 – conteúdos com nome do curso | `GET /api/reports/contents-with-course` |
| SQL 05 – quem assistiu o conteúdo ID=2 | `GET /api/reports/contents/2/viewers` |

**Sobre "quem assistiu a aula":** foi criada a tabela adicional `content_views` (N:N entre `users` e `contents`, com par `user_id + content_id` único), pois um usuário pode assistir várias aulas e uma aula é assistida por vários usuários — colunas extras nas tabelas existentes não resolveriam. Para registrar: `POST /api/contents/{id}/views` com `{ "user_id": 1 }`.

## 8. Rotas da API

CRUD para `users`, `courses`, `modules` e `contents`:

```
GET    /api/{resource}          (filtros: ?user_id= ?course_id= ?module_id=)
POST   /api/{resource}
GET    /api/{resource}/:id
PUT    /api/{resource}/:id
DELETE /api/{resource}/:id
```

Documentação interativa em `/api-docs` e collection em `postman/course-management.postman_collection.json` (importe no Postman; variável `baseUrl`).

## 9. Deploy no Heroku (container único)

O `Dockerfile` da raiz gera uma imagem com a API servindo o React.

```bash
heroku create your-app-name
heroku stack:set container
heroku addons:create heroku-postgresql:essential-0
heroku config:set DATABASE_SSL=true SEED=true
git push heroku main
```
O Heroku injeta `DATABASE_URL` e `PORT`; migrations e seed rodam no boot.

## 10. Git

```bash
git init && git add . && git commit -m "feat: course management test"
git remote add origin <your-repo-url> && git push -u origin main
```

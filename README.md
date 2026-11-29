 README.md | 71 +++++++++++++++++++++++++++++++++++++++++++++----------
 1 file changed, 59 insertions(+), 12 deletions(-)

diff --git a/README.md b/README.md
index 2e6fbe7..7402652 100644
--- a/README.md
+++ b/README.md
@@ -7,13 +7,15 @@ O **Projeto Integrador (PI)** reúne desenvolvimento web, back-end, Ciência de
 
 > ⚠️ **Observação sobre disponibilidade:** Este projeto utiliza uma conta de estudante (**AWS Academy**). Por isso, os serviços **Amazon EC2** (back-end) e **Amazon RDS** (banco de dados) não permanecem ligados 24 horas por dia, ficando ativos apenas durante os períodos de testes e apresentações do laboratório.
 
+🔒 **API (HTTPS via Amazon API Gateway):** `https://i1t8o67d00.execute-api.us-east-1.amazonaws.com/api`
+
 ---
 
 ## 🎯 Objetivos
 * Aplicar conceitos de engenharia de software e arquitetura em nuvem em uma solução prática.
 * Importar, tratar e processar datasets industriais (`.csv`) em lote para geração de indicadores e dashboards interativos.
 * Desenvolver uma API REST segura com criptografia de senhas e controle de acesso baseado em cargos (**RBAC**).
-* Automatizar validações de build (CI) e orquestrar toda a aplicação em contêineres (**Docker & Docker Compose**).
+* Automatizar o build e o deploy do back-end (**CI/CD**) e orquestrar toda a aplicação em contêineres (**Docker & Docker Compose**).
 
 ---
 
@@ -37,16 +39,20 @@ O **Projeto Integrador (PI)** reúne desenvolvimento web, back-end, Ciência de
 ---
 
 ## 🏗 Arquitetura da Aplicação
-A solução utiliza uma arquitetura desacoplada hospedada na **Amazon Web Services (AWS)** e totalmente conteinerizada para desenvolvimento e deploy:
+A solução utiliza uma arquitetura desacoplada hospedada na **Amazon Web Services (AWS)** com suporte a execução local em contêineres:
 
 * **Front-end (Amazon S3 / Docker + Nginx):** Interface web desenvolvida em **React (Vite)** com **Recharts**, servida estaticamente no S3 ou via Nginx em contêiner.
-* **Back-end (Amazon EC2 / Docker):** API REST desenvolvida em **Java 17 com Spring Boot** (`apiusuarios`), containerizada via Docker.
+* **Gateway (Amazon API Gateway):** Ponto de entrada **HTTPS** da API na nuvem, usado pelo front-end.
+* **Back-end (Amazon EC2 / systemd):** API REST desenvolvida em **Java 17 com Spring Boot** (`apiusuarios`), executada na EC2 (Ubuntu) como serviço `apiusuarios.service`. Para execução local, também pode rodar em contêiner Docker.
 * **Banco de Dados (Amazon RDS / MySQL 8.0):** Instância **MySQL** (`projetopi`) contendo as tabelas relacionais (`usuario`, `pneus`, `arquivos`, `ciclos` e `medicoes`).
 
 ```text
-[ Usuário ] ──► [ Front-end (S3 / Nginx) ] ──HTTP/REST──► [ Back-end Spring Boot (EC2 / Docker) ] ──JDBC──► [ MySQL (RDS / Docker) ]
+Nuvem:  [ Usuário ] ──► [ Front-end (S3) ] ──HTTPS──► [ API Gateway ] ──► [ Spring Boot (EC2 / systemd) ] ──JDBC──► [ MySQL (RDS) ]
+Docker: [ Usuário ] ──► [ Front-end (Nginx) ] ──HTTP*──► [ Spring Boot ] ──JDBC──► [ MySQL ]
 ```
 
+\* Requer ajustar a `baseURL` do front-end para a API local (ver a seção de execução com Docker).
+
 ---
 
 ## 💻 Tecnologias Utilizadas
@@ -58,8 +64,10 @@ A solução utiliza uma arquitetura desacoplada hospedada na **Amazon Web Servic
 | **React (Vite) & Recharts** | Interface web responsiva, paginação, tema claro/noturno e gráficos analíticos |
 | **MySQL 8.0 & Amazon RDS** | Armazenamento relacional estruturado em nuvem com inserção em lote |
 | **Amazon S3 & Amazon EC2** | Hospedagem do front-end e servidor de aplicação do back-end |
+| **Amazon API Gateway** | Acesso HTTPS à API hospedada na EC2 |
+| **systemd** | Execução do back-end como serviço na EC2 |
 | **Docker & Docker Compose** | Orquestração completa dos serviços (*multi-stage build* para Java e React) |
-| **Git & GitHub Actions** | Controle de versão e pipeline de Integração Contínua (CI) |
+| **Git & GitHub Actions** | Controle de versão e pipeline de CI/CD (build e deploy do back-end) |
 
 ---
 
@@ -67,7 +75,7 @@ A solução utiliza uma arquitetura desacoplada hospedada na **Amazon Web Servic
 
 ```text
 Projeto-PI/
-├── .github/workflows/          # Pipeline de automação de build (CI)
+├── .github/workflows/          # Pipeline de CI/CD (ci-cd.yml)
 ├── Frontend/                   # Código-fonte da interface web (React + Vite)
 │   ├── src/
 │   │   ├── components/         # Componentes reutilizáveis (StatCard, Paginacao, Efeitos)
@@ -98,9 +106,33 @@ Projeto-PI/
 
 ---
 
+## 🔄 CI/CD e Deploy
+
+O workflow [`ci-cd.yml`](./.github/workflows/ci-cd.yml) é executado em todo **push** e **pull request** para a branch `main`:
+
+| Job | O que faz | Quando roda |
+| :--- | :--- | :--- |
+| **Build Back-end** | Empacota o `.jar` com Java 17 e Maven (sem executar os testes) e o salva como artefato | Push e pull request |
+| **Build Front-end** | Instala as dependências (`npm ci`) e gera o build com Node.js 20 | Push e pull request |
+| **Deploy Back-end** | Para o serviço na EC2, substitui o `.jar`, inicia o serviço e verifica após 15 segundos se está ativo | Apenas push na `main`, após o build do back-end |
+
+> ℹ️ O pipeline **não publica o front-end** no S3; o envio do build (`Frontend/dist/`) é feito à parte.
+
+### Pré-requisitos do deploy automático
+* **Secrets do repositório** (*Settings → Secrets and variables → Actions*):
+  * `EC2_HOST`: endereço público da instância EC2.
+  * `EC2_SSH_KEY`: chave privada SSH do usuário `ubuntu`.
+* **Na instância EC2:**
+  * Serviço `apiusuarios.service` configurado no systemd, com as variáveis de ambiente do banco (`DB_URL`, `DB_USER`, `DB_PASS`).
+  * Pasta `/home/ubuntu/Api`, onde o `.jar` é publicado.
+  * Usuário `ubuntu` com permissão para executar `sudo systemctl` sem senha.
+  * Instância ligada no momento do push (ver observação sobre a AWS Academy).
+
+---
+
 ## 🐳 Como Executar o Projeto com Docker (Recomendado)
 
-Com o **Docker Desktop** instalado e em execução, você pode subir toda a aplicação (Front-end, Back-end e Banco MySQL com o `schema.sql` já carregado) com um único comando:
+Com o **Docker Desktop** instalado e em execução, você pode subir toda a aplicação (Front-end, Back-end e Banco MySQL com o `schema.sql` já carregado) seguindo os passos abaixo:
 
 ### 1. Configurar as Variáveis de Ambiente
 Crie um arquivo chamado `.env` na **raiz do projeto** (ao lado do `docker-compose.yml`) com o seguinte conteúdo:
@@ -113,14 +145,23 @@ DB_URL=jdbc:mysql://db:3306/projetopi?createDatabaseIfNotExist=true&useSSL=false
 SERVER_PORT=8080
 ```
 
-### 2. Construir e Iniciar os Contêineres
+### 2. Apontar o Front-end para a API Local
+Por padrão, o front-end consome a API na nuvem. Para usar o back-end local, altere a `baseURL` em `Frontend/src/services/api.js` **antes do build**:
+
+```js
+baseURL: 'http://localhost:8080/api',
+```
+
+> ⚠️ Não envie essa alteração para a `main`, pois o front-end publicado deve usar a URL do API Gateway.
+
+### 3. Construir e Iniciar os Contêineres
 Na raiz do projeto (`Projeto-PI/`), execute:
 
 ```bash
 docker compose up -d --build
 ```
 
-### 3. Acessar a Aplicação
+### 4. Acessar a Aplicação
 * **Front-end (Interface Web):** [http://localhost](http://localhost)
 * **Back-end (API REST):** [http://localhost:8080](http://localhost:8080)
 
@@ -132,13 +173,19 @@ docker compose up -d --build
 
 ## ⚙️ Como Executar Manualmente (Sem Docker)
 
+**Pré-requisitos:** Java 17, Node.js 20.19 ou superior e MySQL 8.0.
+
 1. **Banco de Dados:** Execute o script `./docs/schema.sql` em uma instância **MySQL** local ou na **AWS RDS**.
-2. **Back-end:** Dentro de `backend/`, crie o arquivo `.env` baseado no `.env.example` (apontando para `localhost` ou para o endpoint do RDS) e execute:
+2. **Back-end:** O Spring Boot lê as configurações das variáveis de ambiente (o arquivo `.env` não é carregado automaticamente). Defina-as no terminal, ajustando o host para `localhost` ou para o endpoint do RDS, e execute:
    ```bash
    cd backend
-   ./mvnw spring-boot:run
+   export DB_URL="jdbc:mysql://localhost:3306/projetopi?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
+   export DB_USER="root"
+   export DB_PASS="sua_senha_aqui"
+   sh mvnw spring-boot:run
    ```
-3. **Front-end:** Dentro de `Frontend/`, instale as dependências e inicie o servidor de desenvolvimento:
+   No Windows (PowerShell), use `$env:DB_URL="..."` (e o mesmo para as demais variáveis) e execute `.\mvnw.cmd spring-boot:run`.
+3. **Front-end:** Para usar a API local, ajuste a `baseURL` em `Frontend/src/services/api.js` para `http://localhost:8080/api`. Depois, instale as dependências e inicie o servidor de desenvolvimento:
    ```bash
    cd Frontend
    npm install
-- 
2.43.0


From bb4d1d6a8af0518386f4667fa8870ec25f3c59b2 Mon Sep 17 00:00:00 2001
From: Claude <noreply@anthropic.com>
Date: Sun, 29 Nov 2026 19:15:29 -0300
Subject: [PATCH 2/3] docs: corrige hospedagem para AWS Amplify e explica o API
 Gateway

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01WmTN6df4d9Q4UcMEaGmr3n
---
 README.md | 16 ++++++++--------
 1 file changed, 8 insertions(+), 8 deletions(-)

diff --git a/README.md b/README.md
index 7402652..1be8ab0 100644
--- a/README.md
+++ b/README.md
@@ -3,7 +3,7 @@
 ## 📚 Sobre o Projeto
 O **Projeto Integrador (PI)** reúne desenvolvimento web, back-end, Ciência de Dados, banco de dados relacional e infraestrutura em nuvem em uma plataforma completa para monitoramento e análise de indicadores industriais de produção e vulcanização de pneus.
 
-🌐 **Acesse a aplicação online (AWS S3):** [http://pifront.s3-website-us-east-1.amazonaws.com](http://pifront.s3-website-us-east-1.amazonaws.com)
+🌐 **Front-end:** hospedado no **AWS Amplify**.
 
 > ⚠️ **Observação sobre disponibilidade:** Este projeto utiliza uma conta de estudante (**AWS Academy**). Por isso, os serviços **Amazon EC2** (back-end) e **Amazon RDS** (banco de dados) não permanecem ligados 24 horas por dia, ficando ativos apenas durante os períodos de testes e apresentações do laboratório.
 
@@ -41,13 +41,13 @@ O **Projeto Integrador (PI)** reúne desenvolvimento web, back-end, Ciência de
 ## 🏗 Arquitetura da Aplicação
 A solução utiliza uma arquitetura desacoplada hospedada na **Amazon Web Services (AWS)** com suporte a execução local em contêineres:
 
-* **Front-end (Amazon S3 / Docker + Nginx):** Interface web desenvolvida em **React (Vite)** com **Recharts**, servida estaticamente no S3 ou via Nginx em contêiner.
-* **Gateway (Amazon API Gateway):** Ponto de entrada **HTTPS** da API na nuvem, usado pelo front-end.
+* **Front-end (AWS Amplify / Docker + Nginx):** Interface web desenvolvida em **React (Vite)** com **Recharts**, hospedada no Amplify ou servida via Nginx em contêiner.
+* **Gateway (Amazon API Gateway):** Implementado para disponibilizar em **HTTPS** a API que roda em **HTTP** na EC2. Assim, o front-end em HTTPS no Amplify consegue consumi-la sem bloqueio de conteúdo misto (*mixed content*) pelo navegador.
 * **Back-end (Amazon EC2 / systemd):** API REST desenvolvida em **Java 17 com Spring Boot** (`apiusuarios`), executada na EC2 (Ubuntu) como serviço `apiusuarios.service`. Para execução local, também pode rodar em contêiner Docker.
 * **Banco de Dados (Amazon RDS / MySQL 8.0):** Instância **MySQL** (`projetopi`) contendo as tabelas relacionais (`usuario`, `pneus`, `arquivos`, `ciclos` e `medicoes`).
 
 ```text
-Nuvem:  [ Usuário ] ──► [ Front-end (S3) ] ──HTTPS──► [ API Gateway ] ──► [ Spring Boot (EC2 / systemd) ] ──JDBC──► [ MySQL (RDS) ]
+Nuvem:  [ Usuário ] ──► [ Front-end (Amplify) ] ──HTTPS──► [ API Gateway ] ──HTTP──► [ Spring Boot (EC2 / systemd) ] ──JDBC──► [ MySQL (RDS) ]
 Docker: [ Usuário ] ──► [ Front-end (Nginx) ] ──HTTP*──► [ Spring Boot ] ──JDBC──► [ MySQL ]
 ```
 
@@ -63,8 +63,8 @@ Docker: [ Usuário ] ──► [ Front-end (Nginx) ] ──HTTP*──► [ Spri
 | **Spring Security Crypto** | Criptografia de senhas com algoritmo **BCrypt** |
 | **React (Vite) & Recharts** | Interface web responsiva, paginação, tema claro/noturno e gráficos analíticos |
 | **MySQL 8.0 & Amazon RDS** | Armazenamento relacional estruturado em nuvem com inserção em lote |
-| **Amazon S3 & Amazon EC2** | Hospedagem do front-end e servidor de aplicação do back-end |
-| **Amazon API Gateway** | Acesso HTTPS à API hospedada na EC2 |
+| **AWS Amplify & Amazon EC2** | Hospedagem do front-end e servidor de aplicação do back-end |
+| **Amazon API Gateway** | Camada HTTPS para a API HTTP hospedada na EC2 |
 | **systemd** | Execução do back-end como serviço na EC2 |
 | **Docker & Docker Compose** | Orquestração completa dos serviços (*multi-stage build* para Java e React) |
 | **Git & GitHub Actions** | Controle de versão e pipeline de CI/CD (build e deploy do back-end) |
@@ -116,7 +116,7 @@ O workflow [`ci-cd.yml`](./.github/workflows/ci-cd.yml) é executado em todo **p
 | **Build Front-end** | Instala as dependências (`npm ci`) e gera o build com Node.js 20 | Push e pull request |
 | **Deploy Back-end** | Para o serviço na EC2, substitui o `.jar`, inicia o serviço e verifica após 15 segundos se está ativo | Apenas push na `main`, após o build do back-end |
 
-> ℹ️ O pipeline **não publica o front-end** no S3; o envio do build (`Frontend/dist/`) é feito à parte.
+> ℹ️ O workflow apenas valida o build do front-end. A hospedagem é feita pelo **AWS Amplify**, fora deste pipeline.
 
 ### Pré-requisitos do deploy automático
 * **Secrets do repositório** (*Settings → Secrets and variables → Actions*):
@@ -196,7 +196,7 @@ docker compose up -d --build
 
 ## 👥 Equipe e Responsabilidades
 
-* **Guilherme Oliveira:** Desenvolvimento Full Stack, Integração, Infraestrutura AWS (S3, EC2, RDS), Docker e CI/CD.
+* **Guilherme Oliveira:** Desenvolvimento Full Stack, Integração, Infraestrutura AWS (Amplify, API Gateway, EC2, RDS), Docker e CI/CD.
 * **Breno Silva:** Desenvolvimento Front-end, construção de dashboards e apoio na experiência do usuário.
 * **Pedro Vasconcelos:** Ciência de Dados, limpeza, tratamento e análise dos indicadores industriais.
 * **Fabiano Silva:** Levantamento de requisitos, regras de negócio e definição de escopo.
-- 
2.43.0


From 9fd4e8dcd0ae22dbb6e6835338c4a68e9465e2ff Mon Sep 17 00:00:00 2001
From: Claude <noreply@anthropic.com>
Date: Sun, 29 Nov 2026 19:16:40 -0300
Subject: [PATCH 3/3] =?UTF-8?q?docs:=20adiciona=20URL=20da=20aplica=C3=A7?=
 =?UTF-8?q?=C3=A3o=20no=20AWS=20Amplify?=
MIME-Version: 1.0
Content-Type: text/plain; charset=UTF-8
Content-Transfer-Encoding: 8bit

Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01WmTN6df4d9Q4UcMEaGmr3n
---
 README.md | 2 +-
 1 file changed, 1 insertion(+), 1 deletion(-)

diff --git a/README.md b/README.md
index 1be8ab0..ac01ccc 100644
--- a/README.md
+++ b/README.md
@@ -3,7 +3,7 @@
 ## 📚 Sobre o Projeto
 O **Projeto Integrador (PI)** reúne desenvolvimento web, back-end, Ciência de Dados, banco de dados relacional e infraestrutura em nuvem em uma plataforma completa para monitoramento e análise de indicadores industriais de produção e vulcanização de pneus.
 
-🌐 **Front-end:** hospedado no **AWS Amplify**.
+🌐 **Acesse a aplicação online (AWS Amplify):** [https://main.d38cr2xidv1dr6.amplifyapp.com/](https://main.d38cr2xidv1dr6.amplifyapp.com/)
 
 > ⚠️ **Observação sobre disponibilidade:** Este projeto utiliza uma conta de estudante (**AWS Academy**). Por isso, os serviços **Amazon EC2** (back-end) e **Amazon RDS** (banco de dados) não permanecem ligados 24 horas por dia, ficando ativos apenas durante os períodos de testes e apresentações do laboratório.
 
-- 
2.43.0

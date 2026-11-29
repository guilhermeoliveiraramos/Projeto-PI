## 📚 Sobre o Projeto

O **Projeto Integrador (PI)** reúne desenvolvimento web, back-end, Ciência de Dados, banco de dados relacional e infraestrutura em nuvem em uma plataforma completa para monitoramento e análise de indicadores industriais de produção e vulcanização de pneus.

🌐 **Acesse a aplicação online (AWS Amplify):** [https://main.d38cr2xidv1dr6.amplifyapp.com/](https://main.d38cr2xidv1dr6.amplifyapp.com/)

> ⚠️ **Observação sobre disponibilidade:** Este projeto utiliza uma conta de estudante (**AWS Academy**). Por isso, os serviços **Amazon EC2** (back-end) e **Amazon RDS** (banco de dados) não permanecem ligados 24 horas por dia, ficando ativos apenas durante os períodos de testes e apresentações do laboratório.

🔒 **API (HTTPS via Amazon API Gateway):** `https://i1t8o67d00.execute-api.us-east-1.amazonaws.com/api`

---

## 🎯 Objetivos

* Aplicar conceitos de engenharia de software e arquitetura em nuvem em uma solução prática.
* Importar, tratar e processar datasets industriais (`.csv`) em lote para geração de indicadores e dashboards interativos.
* Desenvolver uma API REST segura com criptografia de senhas e controle de acesso baseado em cargos (**RBAC**).
* Automatizar o build e o deploy do back-end (**CI/CD**) e orquestrar toda a aplicação em contêineres (**Docker & Docker Compose**).

---

## 🏗 Arquitetura da Aplicação

A solução utiliza uma arquitetura desacoplada hospedada na **Amazon Web Services (AWS)** com suporte a execução local em contêineres:

* **Front-end (AWS Amplify / Docker + Nginx):** Interface web desenvolvida em **React (Vite)** com **Recharts**, hospedada no Amplify ou servida via Nginx em contêiner.
* **Gateway (Amazon API Gateway):** Implementado para disponibilizar em **HTTPS** a API que roda em **HTTP** na EC2. Assim, o front-end em HTTPS no Amplify consegue consumi-la sem bloqueio de conteúdo misto (*mixed content*) pelo navegador.
* **Back-end (Amazon EC2 / systemd):** API REST desenvolvida em **Java 17 com Spring Boot** (`apiusuarios`), executada na EC2 (Ubuntu) como serviço `apiusuarios.service`. Para execução local, também pode rodar em contêiner Docker.
* **Banco de Dados (Amazon RDS / MySQL 8.0):** Instância **MySQL** (`projetopi`) contendo as tabelas relacionais (`usuario`, `pneus`, `arquivos`, `ciclos` e `medicoes`).

```text
Nuvem:  [ Usuário ] ──► [ Front-end (Amplify) ] ──HTTPS──► [ API Gateway ] ──HTTP──► [ Spring Boot (EC2 / systemd) ] ──JDBC──► [ MySQL (RDS) ]
Docker: [ Usuário ] ──► [ Front-end (Nginx) ]   ──HTTP*──► [ Spring Boot ] ──JDBC──► [ MySQL ]
```

\* Requer ajustar a `baseURL` do front-end para a API local (ver a seção de execução com Docker).

---

## 💻 Tecnologias Utilizadas

| Tecnologia | Aplicação no Projeto |
| :--- | :--- |
| **Java 17 & Spring Boot** | API RESTful, regras de negócio e processamento de CSV |
| **Spring Security Crypto** | Criptografia de senhas com algoritmo **BCrypt** |
| **React (Vite) & Recharts** | Interface web responsiva, paginação, tema claro/noturno e gráficos analíticos |
| **MySQL 8.0 & Amazon RDS** | Armazenamento relacional estruturado em nuvem com inserção em lote |
| **AWS Amplify & Amazon EC2** | Hospedagem do front-end e servidor de aplicação do back-end |
| **Amazon API Gateway** | Camada HTTPS para a API HTTP hospedada na EC2 |
| **systemd** | Execução do back-end como serviço na EC2 |
| **Docker & Docker Compose** | Orquestração completa dos serviços (*multi-stage build* para Java e React) |
| **Git & GitHub Actions** | Controle de versão e pipeline de CI/CD (build e deploy do back-end) |

---

## 📂 Estrutura do Projeto

```text
Projeto-PI/
├── .github/workflows/       # Pipeline de CI/CD (ci-cd.yml)
├── Frontend/                # Código-fonte da interface web (React + Vite)
│   ├── src/
│   │   ├── components/      # Componentes reutilizáveis (StatCard, Paginacao, Efeitos)
│   │   ├── pages/           # Telas do sistema (Login, Dashboard, Relatório, Dados, Usuários)
│   │   └── services/        # Comunicação com a API (Axios)
│   ├── Dockerfile           # Build multi-stage (Node + Nginx)
│   └── nginx.conf           # Configuração de rotas SPA no Nginx
├── backend/                 # API REST em Java (Spring Boot)
│   ├── src/main/java/       # Controllers, Services, Models e Repositories
│   ├── Dockerfile           # Build multi-stage (Maven + Eclipse Temurin JRE 17)
│   └── pom.xml              # Dependências Maven
├── docs/                    # Documentação e scripts SQL
│   └── schema.sql           # Script de criação das tabelas e índices do banco
├── docker-compose.yml       # Orquestração dos contêineres (db, backend, frontend)
└── README.md
```

---

## 🔄 CI/CD e Deploy

O workflow [`ci-cd.yml`](./.github/workflows/ci-cd.yml) é executado em todo **push** e **pull request** para a branch `main`:

| Job | O que faz | Quando roda |
| :--- | :--- | :--- |
| **Build Back-end** | Empacota o `.jar` com Java 17 e Maven (sem executar os testes) e o salva como artefato | Push e pull request |
| **Build Front-end** | Instala as dependências (`npm ci`) e gera o build com Node.js 20 | Push e pull request |
| **Deploy Back-end** | Para o serviço na EC2, substitui o `.jar`, inicia o serviço e verifica após 15 segundos se está ativo | Apenas push na `main`, após o build do back-end |

> ℹ️ O workflow apenas valida o build do front-end. A hospedagem é feita pelo **AWS Amplify**, fora deste pipeline.

### Pré-requisitos do deploy automático

* **Secrets do repositório** (*Settings → Secrets and variables → Actions*):
  * `EC2_HOST`: endereço público da instância EC2.
  * `EC2_SSH_KEY`: chave privada SSH do usuário `ubuntu`.
* **Na instância EC2:**
  * Serviço `apiusuarios.service` configurado no systemd, com as variáveis de ambiente do banco (`DB_URL`, `DB_USER`, `DB_PASS`).
  * Pasta `/home/ubuntu/Api`, onde o `.jar` é publicado.
  * Usuário `ubuntu` com permissão para executar `sudo systemctl` sem senha.
  * Instância ligada no momento do push (ver observação sobre a AWS Academy).

---

## 🐳 Como Executar o Projeto com Docker (Recomendado)

Com o **Docker Desktop** instalado e em execução, você pode subir toda a aplicação (Front-end, Back-end e Banco MySQL com o `schema.sql` já carregado) seguindo os passos abaixo:

### 1. Configurar as Variáveis de Ambiente

Crie um arquivo chamado `.env` na **raiz do projeto** (ao lado do `docker-compose.yml`) com o seguinte conteúdo:

```env
DB_ROOT_PASSWORD=sua_senha_root
DB_NAME=projetopi
DB_USER=root
DB_PASS=sua_senha_root
DB_URL=jdbc:mysql://db:3306/projetopi?createDatabaseIfNotExist=true&useSSL=false
SERVER_PORT=8080
```

### 2. Apontar o Front-end para a API Local

Por padrão, o front-end consome a API na nuvem. Para usar o back-end local, altere a `baseURL` em `Frontend/src/services/api.js` **antes do build**:

```js
baseURL: 'http://localhost:8080/api',
```

> ⚠️ Não envie essa alteração para a `main`, pois o front-end publicado deve usar a URL do API Gateway.

### 3. Construir e Iniciar os Contêineres

Na raiz do projeto (`Projeto-PI/`), execute:

```bash
docker compose up -d --build
```

### 4. Acessar a Aplicação

* **Front-end (Interface Web):** [http://localhost](http://localhost)
* **Back-end (API REST):** [http://localhost:8080](http://localhost:8080)

Para encerrar os serviços:

```bash
docker compose down
```

---

## ⚙️ Como Executar Manualmente (Sem Docker)

**Pré-requisitos:** Java 17, Node.js 20.19 ou superior e MySQL 8.0.

1. **Banco de Dados:** Execute o script `./docs/schema.sql` em uma instância **MySQL** local ou na **AWS RDS**.
2. **Back-end:** O Spring Boot lê as configurações das variáveis de ambiente (o arquivo `.env` não é carregado automaticamente). Defina-as no terminal, ajustando o host para `localhost` ou para o endpoint do RDS, e execute:

```bash
cd backend
export DB_URL="jdbc:mysql://localhost:3306/projetopi?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
export DB_USER="root"
export DB_PASS="sua_senha_aqui"
sh mvnw spring-boot:run
```

No Windows (PowerShell), use `$env:DB_URL="..."` (e o mesmo para as demais variáveis) e execute `.\mvnw.cmd spring-boot:run`.

3. **Front-end:** Para usar a API local, ajuste a `baseURL` em `Frontend/src/services/api.js` para `http://localhost:8080/api`. Depois, instale as dependências e inicie o servidor de desenvolvimento:

```bash
cd Frontend
npm install
npm run dev
```

---

## 👥 Equipe e Responsabilidades

* **Guilherme Oliveira:** Desenvolvimento Full Stack, Integração, Infraestrutura AWS (Amplify, API Gateway, EC2, RDS), Docker e CI/CD.
* **Breno Silva:** Desenvolvimento Front-end, construção de dashboards e apoio na experiência do usuário.
* **Pedro Vasconcelos:** Ciência de Dados, limpeza, tratamento e análise dos indicadores industriais.
* **Fabiano Silva:** Levantamento de requisitos, regras de negócio e definição de escopo.

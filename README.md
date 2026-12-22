# 📚 Sobre o Projeto

O **Projeto Integrador (PI)** reúne desenvolvimento web, back-end, Ciência de Dados, banco de dados relacional e infraestrutura em nuvem em uma plataforma completa para monitoramento e análise de indicadores industriais de produção e vulcanização de pneus.

🌐 **Acesse a aplicação online (Vercel):** https://monitoramento-industrial-pneus.vercel.app/#/

### ☁️ Infraestrutura atual

- **Frontend:** Vercel.
- **Backend:** Render.
- **Banco de Dados:** Aiven (MySQL).

> ⚠️ **Observação sobre a AWS:** O projeto também utiliza conhecimentos e experiências adquiridos com a infraestrutura AWS Academy. Os serviços Amazon EC2, Amazon RDS, AWS Amplify e API Gateway foram utilizados anteriormente, mas atualmente estão desativados. A aplicação está hospedada na Vercel, Render e Aiven.

---

## 🎯 Objetivos

- Aplicar conceitos de engenharia de software e arquitetura em nuvem em uma solução prática.
- Importar, tratar e processar datasets industriais (`.csv`) em lote para geração de indicadores e dashboards interativos.
- Desenvolver uma API REST com criptografia de senhas e controle de acesso baseado em cargos (**RBAC**).
- Automatizar o build e o deploy do back-end (**CI/CD**) e orquestrar toda a aplicação em contêineres (**Docker & Docker Compose**).
- Aplicar conhecimentos de infraestrutura em nuvem utilizando AWS e plataformas como Vercel, Render e Aiven.

---

## 🏗 Arquitetura da Aplicação

A solução utiliza uma arquitetura desacoplada, com hospedagem atual na Vercel, Render e Aiven, além de experiência anterior com infraestrutura na **Amazon Web Services (AWS)** e suporte à execução local em contêineres.

### 1. Arquitetura atual — Vercel, Render e Aiven

- **Front-end (Vercel):** Interface web desenvolvida em **React (Vite)** com **Recharts**, hospedada na Vercel.
- **Back-end (Render):** API REST desenvolvida em **Java 17 com Spring Boot** (`apiusuarios`), hospedada na plataforma Render.
- **Banco de Dados (Aiven):** Instância **MySQL 8.0**, utilizada para armazenar as tabelas relacionais (`usuario`, `pneus`, `arquivos`, `ciclos`, `medicoes` e configurações).

```text
[ Usuário ]
     |
     v
[ Front-end (Vercel) ]
     |
     v
[ Spring Boot (Render) ]
     |
    JDBC
     |
     v
[ MySQL (Aiven) ]
```

### 2. Arquitetura AWS — Infraestrutura anterior

A solução também contou com uma arquitetura hospedada na **Amazon Web Services (AWS)**.

- **Front-end (AWS Amplify / Docker + Nginx):** Interface web desenvolvida em React (Vite) com Recharts, hospedada no Amplify ou servida via Nginx em contêiner.
- **Gateway (Amazon API Gateway):** Implementado para disponibilizar em **HTTPS** a API que roda em **HTTP** na EC2. Assim, o front-end em HTTPS no Amplify consegue consumi-la sem bloqueio de conteúdo misto (*mixed content*) pelo navegador.
- **Back-end (Amazon EC2 / systemd):** API REST desenvolvida em **Java 17 com Spring Boot** (`apiusuarios`), executada na EC2 (Ubuntu) como serviço `apiusuarios.service`. Para execução local, também pode rodar em contêiner Docker.
- **Banco de Dados (Amazon RDS / MySQL 8.0):** Instância **MySQL** (`projetopi`) contendo as tabelas relacionais (`usuario`, `pneus`, `arquivos`, `ciclos` e `medicoes`).

**Fluxo da arquitetura AWS:**

```text
Nuvem:

[ Usuário ]
     |
     v
[ Front-end (AWS Amplify) ]
     |
   HTTPS
     |
     v
[ Amazon API Gateway ]
     |
   HTTP
     |
     v
[ Spring Boot (EC2 / systemd) ]
     |
    JDBC
     |
     v
[ MySQL (RDS) ]
```

> ⚠️ **Status da AWS:** A infraestrutura AWS está atualmente desativada. Sua arquitetura permanece documentada como parte da experiência técnica e do desenvolvimento do projeto.

### 3. Arquitetura Docker — Execução local

O projeto também permite executar os serviços localmente utilizando Docker e Docker Compose.

```text
Docker:

[ Usuário ]
     |
     v
[ Front-end (Nginx) ]
     |
    HTTP
     |
     v
[ Spring Boot ]
     |
    JDBC
     |
     v
[ MySQL ]
```

* Requer ajustar a `baseURL` do front-end para a API local (ver a seção de execução com Docker).

---

## 💻 Tecnologias Utilizadas

| Tecnologia | Aplicação no Projeto |
| :--- | :--- |
| **Java 17 & Spring Boot** | API RESTful, regras de negócio e processamento de CSV |
| **Spring Security Crypto** | Criptografia de senhas com algoritmo **BCrypt** |
| **React (Vite) & Recharts** | Interface web responsiva, paginação, tema claro/noturno e gráficos analíticos |
| **MySQL 8.0** | Armazenamento relacional estruturado em nuvem com inserção em lote |
| **Aiven** | Hospedagem atual do banco de dados MySQL |
| **Vercel** | Hospedagem atual do front-end |
| **Render** | Hospedagem atual do back-end |
| **AWS Amplify & Amazon EC2** | Experiência com hospedagem do front-end e servidor de aplicação do back-end |
| **Amazon RDS** | Experiência com banco de dados MySQL em nuvem |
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

O workflow [`ci-cd.yml`](./.github/workflows/ci-cd.yml) foi desenvolvido para ser executado em todo **push** e **pull request** para a branch `main`.

| Job | O que faz | Quando roda |
| :--- | :--- | :--- |
| **Build Back-end** | Empacota o `.jar` com Java 17 e Maven (sem executar os testes) e o salva como artefato | Push e pull request |
| **Build Front-end** | Instala as dependências (`npm ci`) e gera o build com Node.js 20 | Push e pull request |
| **Deploy Back-end AWS** | Para o serviço na EC2, substitui o `.jar`, inicia o serviço e verifica após 15 segundos se está ativo | Configuração anterior de deploy AWS |

> ℹ️ O pipeline original foi desenvolvido para a infraestrutura AWS. Atualmente, a hospedagem é realizada pela integração do GitHub com Vercel e Render.

### Infraestrutura AWS — Deploy anterior

O deploy original utilizava:

- **Secrets do repositório** (*Settings → Secrets and variables → Actions*):
  - `EC2_HOST`: endereço público da instância EC2.
  - `EC2_SSH_KEY`: chave privada SSH do usuário `ubuntu`.

- **Na instância EC2:**
  - Serviço `apiusuarios.service` configurado no systemd, com as variáveis de ambiente do banco (`DB_URL`, `DB_USER`, `DB_PASS`).
  - Pasta `/home/ubuntu/Api`, onde o `.jar` era publicado.
  - Usuário `ubuntu` com permissão para executar `sudo systemctl` sem senha.
  - Instância ligada no momento do push.

### Deploy atual — Vercel, Render e Aiven

- **Vercel:** publicação do front-end conectado ao repositório GitHub.
- **Render:** hospedagem e publicação do back-end Spring Boot.
- **Aiven:** hospedagem do banco de dados MySQL utilizado pelo back-end.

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

Por padrão, o front-end consome a API configurada para o ambiente publicado. Para usar o back-end local, altere a `baseURL` em `Frontend/src/services/api.js` **antes do build**:

```js
baseURL: 'http://localhost:8080/api',
```

> ⚠️ Não envie essa alteração para a `main` sem verificar a configuração do ambiente publicado, pois o front-end precisa utilizar a URL correta da API.

### 3. Construir e Iniciar os Contêineres

Na raiz do projeto (`Projeto-PI/`), execute:

```bash
docker compose up -d --build
```

### 4. Acessar a Aplicação

- **Front-end (Interface Web):** http://localhost
- **Back-end (API REST):** http://localhost:8080

Para encerrar os serviços:

```bash
docker compose down
```

---

## ⚙️ Como Executar Manualmente (Sem Docker)

**Pré-requisitos:** Java 17, Node.js 20.19 ou superior e MySQL 8.0.

### 1. Banco de Dados

Execute o script `./docs/schema.sql` em uma instância MySQL local ou configure a conexão com o banco hospedado na Aiven.

Exemplo de conexão com a Aiven no PowerShell:

```powershell
$env:DB_URL="jdbc:mysql://SEU_HOST_AIVEN:SUA_PORTA/defaultdb?sslMode=REQUIRED"
$env:DB_USER="SEU_USUARIO"
$env:DB_PASS="SUA_SENHA"
```

Substitua os valores pelos dados de conexão fornecidos no painel da Aiven.

### 2. Back-end

O Spring Boot lê as configurações das variáveis de ambiente (o arquivo `.env` não é carregado automaticamente).

No Windows (PowerShell):

```powershell
cd backend

$env:DB_URL="jdbc:mysql://SEU_HOST_AIVEN:SUA_PORTA/defaultdb?sslMode=REQUIRED"
$env:DB_USER="SEU_USUARIO"
$env:DB_PASS="SUA_SENHA"

.\mvnw.cmd spring-boot:run
```

Também é possível utilizar um banco MySQL local, ajustando a URL para `localhost:3306`.

### 3. Front-end

Para usar a API local, ajuste a `baseURL` em `Frontend/src/services/api.js` para:

```js
baseURL: 'http://localhost:8080/api',
```

Depois, instale as dependências e inicie o servidor de desenvolvimento:

```bash
cd Frontend
npm install
npm run dev
```

---

## 👥 Equipe e Responsabilidades

- **Guilherme Oliveira:** Desenvolvimento Full Stack, Integração, Infraestrutura AWS (Amplify, API Gateway, EC2, RDS), Vercel, Render, Aiven, Docker e CI/CD.
- **Breno Silva:** Desenvolvimento Front-end, construção de dashboards e apoio na experiência do usuário.
- **Pedro Vasconcelos:** Ciência de Dados, limpeza, tratamento e análise dos indicadores industriais.
- **Fabiano Silva:** Levantamento de requisitos, regras de negócio e definição de escopo.

---

## 🚀 Resultado

O Projeto Integrador reúne conhecimentos de desenvolvimento Full Stack, análise de dados industriais, banco de dados relacional, automação, containers e infraestrutura em nuvem.

A experiência contempla a arquitetura AWS utilizada anteriormente e a infraestrutura atual com Vercel, Render e Aiven, demonstrando conhecimentos em desenvolvimento, implantação, integração e gerenciamento de aplicações web.

**Projeto Integrador — SENAI**

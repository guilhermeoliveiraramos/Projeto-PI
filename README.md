# Projeto Integrador — Sistema de Monitoramento e Gestão Industrial

## Sobre o Projeto

O Projeto Integrador consiste no desenvolvimento de um sistema web para monitoramento e gestão de processos industriais, com foco no acompanhamento de ciclos de produção, medições, estoque de pneus, indicadores de desempenho e automação.

A aplicação permite visualizar informações operacionais por meio de dashboards, importar dados através de arquivos CSV, gerenciar usuários e configurar parâmetros de funcionamento.

## Aplicação Online

- **Frontend:** https://main.d38cr2xidv1dr6.amplifyapp.com/
- **API:** https://i1t8o67d00.execute-api.us-east-1.amazonaws.com/api

> **Observação:** Os recursos da AWS Academy podem ficar disponíveis apenas durante os períodos de testes e apresentações.

## Tecnologias Utilizadas

### Backend
- Java 17
- Spring Boot
- Spring Web
- Spring Data JPA
- Hibernate
- MySQL
- Maven
- BCrypt

### Frontend
- React
- Vite
- JavaScript
- Axios
- Recharts

### Banco de Dados
- MySQL 8.0
- Amazon RDS

### Infraestrutura e DevOps
- AWS Amplify
- Amazon EC2
- Amazon API Gateway
- Docker
- Docker Compose
- Nginx
- GitHub Actions
- Linux Ubuntu

## Funcionalidades

### Dashboard
- Visualização dos indicadores de produção.
- Quantidade de ciclos realizados.
- Temperatura média.
- Consumo de energia.
- Eficiência da produção.
- Gráficos de desempenho e monitoramento.

### Gestão de Ciclos
- Consulta dos ciclos de produção.
- Visualização dos dados operacionais.
- Controle de status e desempenho.

### Medições
- Consulta das medições industriais.
- Monitoramento de temperatura.
- Monitoramento de pressão.
- Monitoramento de vibração.
- Acompanhamento do consumo energético.

### Gestão de Pneus
- Controle de estoque.
- Consulta dos pneus cadastrados.
- Acompanhamento das informações dos pneus.

### Importação de Arquivos CSV
- Importação de dados de produção.
- Armazenamento dos registros no banco de dados.
- Consulta dos arquivos importados.
- Exclusão dos arquivos e dos registros relacionados.

### Gestão de Usuários
- Cadastro de usuários.
- Edição de informações.
- Controle de cargos e permissões.
- Gerenciamento de usuários.

### Configurações
- Configuração da temperatura máxima.
- Configuração da pressão crítica.
- Definição da meta de tempo de ciclo.
- Configuração de parâmetros operacionais.
- Persistência das configurações no banco de dados.

### Automação
- Geração automática de registros.
- Monitoramento dos parâmetros operacionais.
- Identificação de condições de alerta e intertravamento.

## Arquitetura do Sistema

A aplicação utiliza uma arquitetura dividida em frontend, backend e banco de dados.

```text
                  USUÁRIO
                     |
                     v
              FRONTEND REACT
                     |
                     v
              API GATEWAY AWS
                     |
                     v
             BACKEND SPRING BOOT
                     |
                     v
                MYSQL RDS
```

### Frontend
Desenvolvido em React com Vite, responsável pela interface gráfica, dashboards, gráficos e interação com o usuário.

### Backend
Desenvolvido em Java com Spring Boot, responsável pelas regras de negócio, processamento de dados, gerenciamento de usuários e comunicação com o banco de dados.

### Banco de Dados
MySQL utilizado para armazenar usuários, pneus, arquivos, ciclos, medições e configurações.

## Estrutura do Projeto

```text
Projeto-PI/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── com/senai/apiusuarios/
│   │   │   │       ├── controller/
│   │   │   │       ├── model/
│   │   │   │       ├── repository/
│   │   │   │       └── service/
│   │   │   │
│   │   │   └── resources/
│   │   │
│   │   └── test/
│   │
│   ├── pom.xml
│   └── mvnw.cmd
│
├── Frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── package.json
│   └── vite.config.js
│
├── docker-compose.yml
├── README.md
└── DOCUMENTACAO.md
```

## Banco de Dados

O sistema utiliza MySQL para armazenar os dados da aplicação.

Principais tabelas:

| Tabela | Descrição |
|---|---|
| usuario | Dados dos usuários |
| pneus | Cadastro e estoque de pneus |
| arquivos | Arquivos CSV importados |
| ciclos | Registros dos ciclos de produção |
| medicoes | Dados das medições industriais |
| configuracoes | Parâmetros operacionais |

## Executando o Projeto Localmente

### Pré-requisitos

- Java 17
- Node.js
- MySQL 8.0
- Git

### 1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
cd Projeto-PI
```

### 2. Configurar o banco de dados

Crie o banco de dados MySQL:

```sql
CREATE DATABASE projetopi;
```

Configure as variáveis de ambiente utilizadas pelo backend.

No PowerShell:

```powershell
$env:DB_URL="jdbc:mysql://localhost:3306/projetopi?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC"
$env:DB_USER="root"
$env:DB_PASS="sua_senha"
```

### 3. Executar o Backend

Entre na pasta:

```powershell
cd backend
```

Execute:

```powershell
.\mvnw.cmd spring-boot:run
```

O backend ficará disponível em:

```text
http://localhost:8080
```

### 4. Executar o Frontend

Abra outro terminal e entre na pasta:

```powershell
cd Frontend
```

Instale as dependências:

```bash
npm install
```

Execute:

```bash
npm run dev
```

O frontend ficará disponível no endereço informado pelo Vite, normalmente:

```text
http://localhost:5173
```

## Docker

O projeto também possui configuração para execução utilizando Docker Compose.

Para construir e iniciar os serviços:

```bash
docker compose up -d --build
```

Para parar os serviços:

```bash
docker compose down
```

Os endereços locais previstos são:

- Frontend: http://localhost
- Backend: http://localhost:8080

## Deploy e Infraestrutura AWS

A aplicação utiliza serviços da Amazon Web Services para disponibilização online.

| Serviço | Responsabilidade |
|---|---|
| AWS Amplify | Hospedagem do frontend |
| Amazon API Gateway | Entrada HTTPS para a API |
| Amazon EC2 | Execução do backend |
| Amazon RDS | Banco de dados MySQL |

O backend é executado em uma instância Ubuntu EC2 como serviço Linux:

```text
apiusuarios.service
```

O banco de dados utiliza MySQL 8.0 hospedado no Amazon RDS.

## CI/CD — GitHub Actions

O projeto possui workflow de integração e entrega contínua em:

```text
.github/workflows/ci-cd.yml
```

O workflow executa etapas de:

1. Build do backend utilizando Java 17 e Maven.
2. Build do frontend utilizando Node.js.
3. Geração do artefato JAR.
4. Deploy do backend na EC2 após alterações na branch principal.
5. Reinicialização do serviço da aplicação.

Secrets utilizados no GitHub Actions:

```text
EC2_HOST
EC2_SSH_KEY
```

As configurações de acesso ao banco são fornecidas ao backend por variáveis de ambiente.

## Testes

O backend possui testes automatizados executados pelo Maven.

Para executar:

```powershell
cd backend
.\mvnw.cmd test
```

Para executar a compilação completa:

```powershell
.\mvnw.cmd clean install
```

## Segurança e Permissões

O sistema possui controle de acesso baseado em cargos:

- **GERENTE:** gerenciamento administrativo e operações permitidas ao cargo.
- **ENGENHEIRO:** acesso às funcionalidades operacionais e técnicas permitidas.
- **OPERADOR:** acesso às funcionalidades de consulta permitidas.

As senhas são armazenadas utilizando hash BCrypt.

## Equipe

| Integrante | Responsabilidade |
|---|---|
| Guilherme Oliveira | Full Stack, integração e infraestrutura AWS, Docker e CI/CD |
| Breno Silva | Desenvolvimento Frontend, dashboards e experiência do usuário |
| Pedro Vasconcelos | Ciência de Dados, tratamento e análise de indicadores |
| Fabiano Silva | Requisitos, regras de negócio e definição do escopo |

## Objetivo do Projeto

Desenvolver uma solução web integrada para monitoramento e gestão industrial, aplicando conhecimentos de desenvolvimento Full Stack, banco de dados, engenharia de software, análise de dados, automação e infraestrutura em nuvem.

---

**Projeto Integrador — SENAI**

<p align="center">
  <a href="https://www.inteli.edu.br/">
    <img src="assets/inteli.png" alt="Inteli - Instituto de Tecnologia e Liderança" width="35%" style="margin-right: 30px;">
  </a>
  <a href="https://www.fm.usp.br/fmusp/">
    <img src="assets/fmusp.png" alt="FMUSP - Faculdade de Medicina da USP" width="35%">
  </a>
</p>

<br>

#  RehabSense – IDE Programável para Avaliação e Treino de Padrões de Preensão Manual

##  Módulo: IDE Programável para Dispositivos Sensoriais

##  Integrantes

<div align="center">
  <table>
    <tr>
     <td align="center"><a href="https://www.linkedin.com/in/gabriel-scarpelin-diniz-425258144/"><img width="100px" style="" src="assets/scarpelin.png" alt=""/><br><sub><b>Gabriel Scarpelin</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/giovanna-britto/"><img style=""src="assets/giovanna.png" alt="" width="100px"><br><sub><b>Giovanna Britto</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/igor-passo/"><img style="" src="assets/igor.png" alt="" width="100px"/><br><sub><b> Igor Oliveira</b></sub></a></td>
        <td align="center"><a href="https://www.linkedin.com/in/jonathanteoalves/"><img style="" width="100px" src="assets/jonathan.png"  alt=""/><br><sub><b>Jonathan Alves</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/marcoruas/"><img style="" width="100px" src="assets/marco.png" alt=""/><br><sub><b>Marco Peixoto</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/pedro-pinheiro-rodrigues-b129b62b7/"><img width="100px" style="" src="assets/pedro.png" alt=""/><br><sub><b>Pedro Pinheiro</b></sub></a></td>
      <td align="center"><a href="https://www.linkedin.com/in/vinicius-testa-passos/"><img style="" width="100px" src="assets/vinicius.png" alt=""/><br><sub><b>Vinicius Testa</b></sub></a></td>
    </tr>
  </table>
</div>


##  Professores (Instrutores e Orientadores)

- [Ana Cristina dos Santos](https://www.linkedin.com/in/anacristinadossantos/)
- [Cristina Gramani](https://www.linkedin.com/in/cristina-gramani-79250363/)
- [Filipe Gonçalves](https://www.linkedin.com/in/filipe-gonçalves-08a55015b/)
- [Francisco Escobar](https://www.linkedin.com/in/francisco-escobar/)
- [Lisane Valdo](https://www.linkedin.com/in/lisane-valdo/)
- [Rafael Will M. de Araújo](https://www.linkedin.com/in/rafaelwillaraujo/)
- [Rodolfo Goya](https://www.linkedin.com/in/rodolfo-goya/)
- [Tomaz Mikio Sasaki](https://www.linkedin.com/in/tmsasaki/)

---

##  Descrição do Projeto

O **RehabSense** é uma plataforma voltada à **reabilitação da função manual** por meio de dispositivos sensoriais e uma **IDE programável** que permite a terapeutas ocupacionais e fisioterapeutas **criar e personalizar atividades de treino e avaliação** de padrões de **preensão manual** em pacientes com **déficits de força muscular e coordenação motora fina**.

O sistema prevê a integração entre:
- Um **dispositivo físico sensorial** (como luva ou objetos instrumentados com sensores);
- Uma **interface paciente-dispositivo**, que coleta dados de força, movimento e pressão;
- Uma **interface para o terapeuta**, que permite a configuração e acompanhamento das atividades via compilador próprio da linguagem RehabSense.

---

## Sumário

- [RehabSense – IDE Programável para Avaliação e Treino de Padrões de Preensão Manual](#rehabsense--ide-programável-para-avaliação-e-treino-de-padrões-de-preensão-manual)
  - [Módulo: IDE Programável para Dispositivos Sensoriais](#módulo-ide-programável-para-dispositivos-sensoriais)
  - [Integrantes](#integrantes)
  - [Professores (Instrutores e Orientadores)](#professores-instrutores-e-orientadores)
  - [Descrição do Projeto](#descrição-do-projeto)
  - [Sumário](#sumário)
  - [Documentação Principal](#documentação-principal)
  - [Quick Start](#quick-start)
  - [Estrutura de Pastas](#estrutura-de-pastas)
  - [Documentação Acadêmica](#documentação-acadêmica)
      - [Link para o Artigo (PDF)](#link-para-o-artigo-pdf)
  - [Linguagem TOYA](#linguagem-toya)
    - [***Nome:*** TOYA (*Therapeutic Ocupational hYper Automate*)](#nome-toya-therapeutic-ocupational-hyper-automate)
    - [***Extensão:*** `.to`](#extensão-to)
    - [Principais Características](#principais-características)
  - [Dispositivo Físico (Hardware)](#dispositivo-físico-hardware)
  - [Software (IDE RehabSense)](#software-ide-rehabsense)
  - [Instalação, Configuração e Execução](#instalação-configuração-e-execução)
    - [Pré-requisitos](#pré-requisitos)
    - [Backend e Compilador (Docker)](#backend-e-compilador-docker)
      - [1. Clone o repositório](#1-clone-o-repositório)
      - [2. Configure as variáveis de ambiente](#2-configure-as-variáveis-de-ambiente)
      - [3. Suba os containers](#3-suba-os-containers)
      - [4. Verifique se os serviços estão rodando](#4-verifique-se-os-serviços-estão-rodando)
    - [Frontend (Electron)](#frontend-electron)
      - [1. Navegue até a pasta do frontend](#1-navegue-até-a-pasta-do-frontend)
      - [2. Configure as variáveis de ambiente](#2-configure-as-variáveis-de-ambiente-1)
      - [3. Instale as dependências](#3-instale-as-dependências)
      - [4. Execute a aplicação em modo de desenvolvimento](#4-execute-a-aplicação-em-modo-de-desenvolvimento)
    - [Fluxo Completo de Execução](#fluxo-completo-de-execução)
  - [Tecnologias Utilizadas](#tecnologias-utilizadas)
    - [Frontend](#frontend)
    - [Backend](#backend)
    - [Compilador (Analisador Léxico)](#compilador-analisador-léxico)
    - [DevOps e Infraestrutura](#devops-e-infraestrutura)
  - [Histórico de Versões](#histórico-de-versões)
  - [Licença / License](#licença--license)
##  Documentação Principal

<div align="center">
  <table>
    <tr>
      <td align="center" width="25%">
        <a href="artefatos/documentacao-linguagem.md">
          <img src="https://img.shields.io/badge/📖_Linguagem-TOYA-blue?style=for-the-badge" alt="Linguagem"/>
        </a>
        <br><sub>Especificação completa da linguagem TOYA: tipos, tokens, gramática e regras de erro</sub>
      </td>
      <td align="center" width="25%">
        <a href="artefatos/documentacao-compilador.md">
          <img src="https://img.shields.io/badge/⚙️_Compilador-API-green?style=for-the-badge" alt="Compilador"/>
        </a>
        <br><sub>Analisadores léxico, sintático, semântico e gerador de código</sub>
      </td>
      <td align="center" width="25%">
        <a href="artefatos/documentacao-ide.md">
          <img src="https://img.shields.io/badge/🖥️_IDE-Desktop-purple?style=for-the-badge" alt="IDE"/>
        </a>
        <br><sub>Interface desktop Electron para terapeutas e gestão de sessões</sub>
      </td>
      <td align="center" width="25%">
        <a href="artefatos/arquitetura-sistema.md">
          <img src="https://img.shields.io/badge/🔧_Hardware-Luva-orange?style=for-the-badge" alt="Hardware"/>
        </a>
        <br><sub>Arquitetura do sistema e integração com dispositivo sensorial</sub>
      </td>
    </tr>
  </table>
</div>

---

##  Quick Start

Execute o projeto em 4 comandos:

```bash
# 1. Clone o repositório
git clone https://github.com/Inteli-College/2025-2B-T11-CC08-G03.git
cd 2025-2B-T11-CC08-G03

# 2. Suba o Backend e Compilador (Docker)
cd src/backend && docker-compose up -d

# 3. Inicie o Frontend (em outro terminal)
cd src/frontend && npm install && npm start
```

| Serviço | URL |
|---------|-----|
| Frontend | Abre automaticamente (Electron) |
| Backend API | http://localhost:3000 |
| Compilador API | http://localhost:8000 |
| Docs Compilador | http://localhost:8000/docs |

> **Pré-requisitos:** Docker, Node.js v18+, npm e Git instalados.

---

##  Estrutura de Pastas

```text
/
├── artefatos/        # Documentos e entregas das sprints
│   └── assets/       # Imagens e logos usadas nos artefatos
├── assets/           # Recursos públicos (imagens, logos, icons)
├── src/              # Código-fonte da aplicação e componentes
├── slides/           # Apresentações e reviews
├── .gitignore
└── README.md
```

---

##  Documentação Acadêmica

O desenvolvimento técnico e científico deste projeto é detalhado em um artigo científico localizado na pasta `/artefatos`.

> **Nota de Formatação:** O artigo final foi redigido seguindo o **padrão da SBC (Sociedade Brasileira de Computação)**, utilizando o template oficial para publicações científicas.

#### [Link para o Artigo (PDF)](artefatos\artigo.md) 
---

##  Linguagem TOYA

### ***Nome:*** TOYA (*Therapeutic Ocupational hYper Automate*)
### ***Extensão:*** `.to`

A **TOYA** é uma linguagem de domínio específico (DSL) desenvolvida em **português**, priorizando a legibilidade com frases curtas e poucos símbolos, com o objetivo de ser utilizada por profissionais que não dominam programação. Ela foi projetada para descrever rotinas e avaliações terapêuticas, servindo como ponte entre o raciocínio clínico e a programação de dispositivos IoT (luvas sensoriais).

A linguagem funciona em dois cenários: gerada automaticamente pela IDE (orientada por padrões de preenção SHAP) ou escrita livremente pelo terapeuta para personalizar exercícios.

### Principais Características

* **Tipagem Estática Explícita:** Possui quatro tipos básicos: `numero`, `texto`, `logico` e `dedo`.
* **Estrutura de Sessão:** Todo código deve estar contido em um bloco `INICIA_SESSAO` ... `FINALIZA_SESSAO`.
* **Controle de Fluxo Simplificado:** Utiliza estruturas como `se`, `senao`, `repita`, `retorna` e `enquanto`.
* **Integração Nativa com Hardware:** Possui funções específicas para controle da luva, como `conectar_luva()`, `calibrar_luva()` e `ler_forca(dedo)`.

Para informações mais detalhadas sobre a linguagem acesse a pasta: <br>
[📄 Documentação da Linguagem TOYA](./artefatos/documentacao-linguagem.md)

---
##  Dispositivo Físico (Hardware)

O componente físico do ecossistema **RehabSense** consiste em **dedais/luva sensorial inteligente**, projetada para capturar métricas precisas de força e movimento durante os exercícios de reabilitação.

O hardware foi desenvolvido com foco em portabilidade e ergonomia, utilizando os seguintes componentes tecnológicos:

- **Sensores de Força:** Cada luva é equipada com **5 sensores FSR**, posicionados estrategicamente nas pontas dos dedos para monitorar a pressão exercida. Os sensores estão fixados sobre dedais avulsos, ligados por fios no microcontrolador.
- **Processamento e Conectividade:** O controle é realizado pelo microcontrolador **ESP32-S3 Mini**, que processa os dados analógicos dos sensores e os transmite em tempo real para a IDE via **Bluetooth Low Energy (BLE)**. O microcontrolador fica dentro de um 'case' de plástico.
- **Alimentação:** O sistema é alimentado por baterias **CR2032**, garantindo leveza e ausência de muitos fios externos durante o uso.
  
---

## Software (IDE RehabSense)

O componente de software da solução é a **IDE RehabSense**, uma plataforma desktop integrada responsável pelo gerenciamento completo do ciclo de reabilitação. Ela permite que terapeutas e fisioterapeutas criem, validem e executem programas de exercícios personalizados utilizando a linguagem de domínio específico **TOYA**.

A aplicação foi estruturada para atender tanto demandas clínicas quanto técnicas, dividida nos seguintes módulos:

- **Interface Terapêutica:** Ambiente visual e guiado onde profissionais de saúde podem criar exercícios através  da descrição do exercício para uma inteligência artificial, de **blocos lógicos**, ou edição direta de código, com foco em usabilidade e redução de carga cognitiva
- **Compilador Integrado:** O sistema processa a linguagem TOYA em tempo real, realizando análises léxicas, sintáticas e semânticas para garantir que apenas exercícios livres de erros sejam executados pelos pacientes.
- **Controle e Monitoramento:** A camada de execução conecta o software às luvas sensoriais, recebendo dados de pressão para fornecer feedbacks visuais imediatos e registrar o progresso da sessão.
- **Código Runner:** Um módulo dedicado para desenvolvedores que expõe a estrutura interna do compilador (tokens, árvore sintática e tabela de símbolos), facilitando a depuração e a evolução contínua da linguagem sem interferir na experiência clínica.
- **Persistência e Gestão de Dados:** O sistema integra-se a bancos de dados PostgreSQL e MongoDB para garantir o armazenamento seguro do histórico de pacientes, métricas de desempenho e registros de cada sessão, permitindo auditoria e acompanhamento contínuo do progresso terapêutico.

#### [Link para o Vídeo da Versão Final da IDE](https://youtu.be/T36iQX24BMo) 

##  Instalação, Configuração e Execução

### Pré-requisitos

Antes de iniciar, certifique-se de ter instalado:

- **Docker** e **Docker Compose** (para Backend e Compilador)
- **Node.js** v18+ e **npm** (para Frontend)
- **Git** (para clonar o repositório)

### Backend e Compilador (Docker)

O backend (NestJS + PostgreSQL) e o compilador (FastAPI + Analisador Léxico) rodam em containers Docker.

#### 1. Clone o repositório

```bash
git clone https://github.com/Inteli-College/2025-2B-T11-CC08-G03.git
cd 2025-2B-T11-CC08-G03
```

#### 2. Configure as variáveis de ambiente

Navegue até a pasta do backend e verifique o arquivo `.env`:

```bash
cd src/backend
```

O arquivo `.env` deve conter:

```env
# Postgres
POSTGRES_URL="postgresql://postgres:postgres@localhost:5432/rehabsense?schema=public"
POSTGRES_SHADOW_URL="postgresql://postgres:postgres@localhost:5432/rehabsense_shadow?schema=public"

# Mongo
MONGO_URL="mongodb://mongo:mongo@localhost:27017/rehabsense?authSource=admin"

# App
JWT_SECRET="dev-super-secret"
PORT=3000

# Compiler
COMPILER_PORT=8000
```

#### 3. Suba os containers

```bash
# Construir as imagens e subir os containers
docker-compose up -d

# Ver os logs em tempo real
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f backend
docker-compose logs -f compiler
```

#### 4. Verifique se os serviços estão rodando

- **Backend**: [http://localhost:3000](http://localhost:3000)
- **PostgreSQL**: `localhost:5432`
- **Compilador**: [http://localhost:8000](http://localhost:8000)
- **Documentação da API do Compilador**: [http://localhost:8000/docs](http://localhost:8000/docs)


---

### Frontend (Electron)

O frontend é uma aplicação desktop construída com Electron, React e Material-UI.

#### 1. Navegue até a pasta do frontend

```bash
cd src/frontend
```

#### 2. Configure as variáveis de ambiente

Crie ou verifique o arquivo `.env`:

```env
# API Configuration
VITE_API_URL=http://localhost:3000

# Compiler API Configuration
VITE_COMPILER_API_URL=http://localhost:8000
```

#### 3. Instale as dependências

```bash
npm install
```

#### 4. Execute a aplicação em modo de desenvolvimento

```bash
npm start
```

Isso abrirá a aplicação Electron com hot-reload ativado.


---

### Fluxo Completo de Execução

1. **Inicie o Backend e o Compilador**:
   ```bash
   cd src/backend
   docker-compose up -d
   ```

2. **Verifique se os serviços estão rodando**:
   ```bash
   docker-compose ps
   ```

3. **Inicie o Frontend**:
   ```bash
   cd ../frontend
   npm install
   npm start
   ```

4. **Acesse a aplicação**:
   - A janela do Electron abrirá automaticamente
   - Faça login com as credenciais cadastradas
---

##  Tecnologias Utilizadas

### Frontend

<div>
  <img src="https://img.shields.io/badge/Electron-47848F?style=for-the-badge&logo=electron&logoColor=white" alt="Electron"/>
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React"/>
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Material--UI-0081CB?style=for-the-badge&logo=mui&logoColor=white" alt="Material-UI"/>
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"/>
  <img src="https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white" alt="Axios"/>
  <img src="https://img.shields.io/badge/React_Router-CA4245?style=for-the-badge&logo=react-router&logoColor=white" alt="React Router"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS"/>
</div>

### Backend

<div>
  <img src="https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS"/>
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma"/>
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=JSON%20web%20tokens&logoColor=white" alt="JWT"/>
  <img src="https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white" alt="Jest"/>
</div>

### Compilador (Analisador Léxico)

<div>
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python"/>
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI"/>
  <img src="https://img.shields.io/badge/Uvicorn-499848?style=for-the-badge&logo=gunicorn&logoColor=white" alt="Uvicorn"/>
</div>

### DevOps e Infraestrutura

<div>
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/Docker_Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker Compose"/>
  <img src="https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white" alt="Git"/>
  <img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"/>
</div>


---

##  Histórico de Versões
> Registre aqui os principais marcos e entregas (por sprint ou versão).

---

##  Licença / License

<img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/cc.svg"><img style="height:22px!important;margin-left:3px;vertical-align:text-bottom;" src="https://mirrors.creativecommons.org/presskit/icons/by.svg">
<p xmlns:cc="http://creativecommons.org/ns#" xmlns:dct="http://purl.org/dc/terms/">
  <a property="dct:title" rel="cc:attributionURL" href="">RehabSense</a> by Inteli - Instituto de Tecnologia e Liderança e FMUSP - Faculdade de Medicina da USP é licenciado sob 
  <a href="http://creativecommons.org/licenses/by/4.0/?ref=chooser-v1" target="_blank" rel="license noopener noreferrer">
  Attribution 4.0 International</a>.
</p>

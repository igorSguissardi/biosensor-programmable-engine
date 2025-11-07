# Documentação da Aplicação

## Backend

O backend da aplicação é construído utilizando NestJS e implementa uma API RESTful completa para gerenciamento de um sistema de reabilitação manual. O sistema foi desenvolvido para conectar terapeutas, pacientes e dispositivos de hardware em um fluxo integrado de tratamento, permitindo o acompanhamento detalhado de sessões de reabilitação, a criação de planos terapêuticos personalizados e a coleta de dados em tempo real através de sensores especializados. A aplicação utiliza PostgreSQL como banco de dados principal, com o Prisma ORM facilitando a comunicação entre o código e o banco. A autenticação é baseada em JWT (JSON Web Tokens), garantindo que apenas usuários autorizados possam acessar os recursos do sistema.

O sistema é organizado em módulos independentes que se comunicam através de injeção de dependências e compartilhamento de serviços. O módulo Prisma atua como base para todos os outros, fornecendo acesso ao banco de dados. O módulo Auth protege as rotas e fornece decorators e guards que são utilizados por praticamente todos os outros módulos para verificar autenticação e autorização. O fluxo principal começa com o cadastro e login de terapeutas, passando pela gestão de pacientes, criação de planos terapêuticos, agendamento de consultas, execução de sessões com coleta de telemetria, e finalmente a geração de relatórios para acompanhamento da evolução dos pacientes.

### Autenticação (Auth)

O módulo de autenticação funciona como a porta de entrada para toda a aplicação, gerenciando o registro, login e controle de acesso dos usuários. Quando um usuário deseja acessar o sistema, ele precisa primeiro se registrar através da rota `POST /auth/register`, que permite o registro de novos terapeutas criando uma conta com email e senha. Para usuários existentes, a rota `POST /auth/login` autentica as credenciais e retorna um access token e um refresh token.

Quando o access token expira, a rota `POST /auth/refresh` permite renová-lo utilizando o refresh token, evitando que o usuário precise fazer login novamente. A rota `GET /auth/me` retorna as informações do usuário atualmente autenticado, permitindo que a aplicação frontend saiba quem está logado e quais são suas permissões. O processo de autenticação gera tokens JWT que devem ser enviados em todas as requisições subsequentes através do header Authorization com o formato "Bearer <token>".

Esses tokens são validados por guards que protegem as rotas de todos os outros módulos, garantindo que apenas usuários autenticados e com as permissões corretas possam acessar determinados recursos. O sistema implementa isolamento de dados: cada terapeuta só consegue visualizar e manipular seus próprios pacientes e sessões, garantindo privacidade e conformidade com regulamentações de proteção de dados.

### Gestão de Usuários (Users)

O módulo Users gerencia o cadastro e manutenção de usuários do sistema, incluindo terapeutas e administradores. Ele armazena dados pessoais como nome, email e telefone, além de credenciais de acesso e informações profissionais específicas como especialidade e número de registro. O módulo implementa controle de perfis através de roles, diferenciando entre ADMIN e THERAPIST, e mantém informações sobre avatar e status de ativação de cada usuário. Este módulo trabalha em conjunto com o módulo Auth para garantir que as informações de usuários sejam consistentes e seguras.

### Gestão de Pacientes (Patients)

O módulo Patients é responsável por todo o ciclo de vida dos pacientes no sistema. Cada paciente é criado por um terapeuta específico através da rota `POST /patients` e permanece vinculado a ele, garantindo privacidade e separação de dados entre profissionais. O módulo armazena informações completas sobre cada paciente, incluindo dados pessoais como nome completo, data de nascimento e CPF, informações de contato como email, telefone e endereço, além de dados clínicos relevantes como condições médicas, ocupação, atividades diárias e observações do terapeuta.

A rota `GET /patients` lista todos os pacientes do terapeuta autenticado e suporta busca por nome através do parâmetro `search`, facilitando a localização de pacientes em bases grandes. Quando é necessário visualizar detalhes completos de um paciente específico, a rota `GET /patients/:id` retorna todas as informações armazenadas. Para atualizar dados de um paciente existente, utiliza-se a rota `PATCH /patients/:id`, e quando necessário remover um paciente do sistema, a rota `DELETE /patients/:id` realiza essa operação.

Todas essas rotas são protegidas por autenticação JWT e validam se o terapeuta tem permissão para acessar o paciente solicitado. O módulo Patients se comunica intensamente com outros módulos: as sessões de reabilitação criadas no módulo Sessions referenciam pacientes, os planos terapêuticos do módulo Plans são vinculados a pacientes específicos, e os relatórios do módulo Reports agregam dados de sessões por paciente. Essa integração permite que o sistema mantenha uma visão completa e consistente de cada paciente ao longo de todo seu tratamento.

### Planos Terapêuticos (Plans) e Exercícios (Exercises-Shap)

O módulo Plans trabalha em conjunto com o módulo Exercises-Shap para permitir que terapeutas criem planos de tratamento personalizados. O módulo Exercises-Shap mantém um catálogo de exercícios baseados no protocolo SHAP (Southampton Hand Assessment Procedure), cada um com nome, descrição, tipo de preensão (grip) e parâmetros padrão como força, duração e repetições. O terapeuta, ao criar um plano através do módulo Plans, seleciona exercícios desse catálogo e customiza os parâmetros de acordo com as necessidades específicas do paciente.

Um plano terapêutico é composto por múltiplos itens ordenados, cada um representando um exercício com configurações específicas de força alvo (em percentual), duração em segundos e número de repetições. Esses planos servem como base para as sessões de reabilitação: quando uma nova sessão é criada, ela pode ser vinculada a um plano existente, e os exercícios do plano são automaticamente carregados para serem executados durante a sessão. Essa separação entre definição de exercícios e planos permite que o sistema seja flexível: o catálogo de exercícios pode ser expandido sem afetar os planos existentes, e múltiplos planos podem usar os mesmos exercícios com parâmetros diferentes.

### Agendamentos (Appointments)

O módulo Appointments gerencia o agendamento de consultas entre terapeutas e pacientes. Cada agendamento registra a data, hora, duração prevista e tipo de consulta. O sistema rastreia o status de cada agendamento através de estados bem definidos: SCHEDULED para agendamentos confirmados, PRESENT quando o paciente compareceu, ABSENT quando o paciente faltou, e PENDING quando a confirmação ainda está pendente.

Os agendamentos servem como ponte entre o planejamento e a execução: quando uma sessão de reabilitação é criada, ela pode ser opcionalmente vinculada a um agendamento existente, criando uma ligação entre o compromisso marcado e a sessão efetivamente realizada. Isso permite ao sistema rastrear a aderência do paciente ao tratamento e facilita a organização da agenda do terapeuta. O módulo mantém referências tanto ao paciente quanto ao terapeuta, além de permitir observações e notas sobre cada agendamento.

### Sessões de Reabilitação (Sessions)

- O módulo Sessions orquestra o ciclo de vida de uma sessão: CREATED → RUNNING → COMPLETED/CANCELLED.
- Endpoints principais: `POST /sessions`, `GET /sessions`, `GET /sessions/:id`, `PATCH /sessions/:id`, `DELETE /sessions/:id`.
- Operações de execução: `POST /sessions/:id/start`, `POST /sessions/:id/next-exercise`, `POST /sessions/:id/exercises`, `POST /sessions/:id/telemetry`, `POST /sessions/:id/complete`, `POST /sessions/:id/cancel`.
- Observações e resumo: `POST /sessions/:id/observations` e `GET /sessions/:id/summary` (métricas consolidadas).
- Integração com Telemetry para armazenar leituras por timestamp; cálculo automático de métricas (ex.: taxa de sucesso, força média) para análises e relatórios.

### Dispositivos e Sensores (Devices)

O módulo Devices é responsável pelo gerenciamento dos equipamentos físicos conectados ao sistema, como luvas sensoriais e outros dispositivos de captura de dados biomecânicos. Cada dispositivo é identificado univocamente por um número de série e possui informações sobre versão de firmware, nível de bateria e qualidade de sinal. O sistema monitora continuamente o status de conexão de cada dispositivo, classificando-o como CONNECTED quando está conectado e operacional, DISCONNECTED quando desconectado, ou DEGRADED quando há problemas de conexão.

Cada dispositivo pode ter múltiplos sensores associados, e o módulo rastreia a saúde individual de cada sensor através de indicadores como status de saúde (isHealthy) e percentual de saúde. Isso permite identificar componentes defeituosos antes que afetem a qualidade das sessões. Embora o módulo Devices gerencie o cadastro e monitoramento dos equipamentos, durante as sessões de reabilitação é o módulo Telemetry que efetivamente recebe e armazena os dados capturados pelos sensores. Essa separação de responsabilidades mantém o sistema organizado e permite que cada módulo se concentre em sua função específica.

### Telemetria (Telemetry)

O módulo Telemetry é especializado no armazenamento de grandes volumes de dados de sensores em tempo real. Durante uma sessão de reabilitação ativa, este módulo recebe continuamente leituras através da rota de telemetria do módulo Sessions. Cada leitura contém um timestamp preciso, uma referência ao sensor que gerou o dado, e um payload em formato JSON flexível, permitindo armazenar diferentes tipos de dados dependendo do sensor.

Os dados de telemetria são indexados por sessão e por timestamp, permitindo consultas eficientes para análise posterior. Este módulo trabalha em estreita colaboração com o módulo Sessions: enquanto Sessions gerencia o fluxo e estado da sessão, Telemetry se concentra exclusivamente no armazenamento otimizado dos dados brutos dos sensores. Essa arquitetura permite que o sistema lide com altas taxas de gravação de dados sem comprometer o desempenho das outras funcionalidades.

### Relatórios e Análises (Reports)

O módulo Reports consome informações armazenadas pelos módulos Sessions e Telemetry para gerar análises e métricas agregadas sobre o progresso dos pacientes. O sistema cria snapshots periódicos de métricas, armazenando informações como força média aplicada, taxa de sucesso e quantidade de sessões realizadas em cada período para cada tipo de preensão.

Esses snapshots permitem visualizar a evolução do paciente ao longo do tempo sem precisar processar grandes volumes de dados brutos a cada consulta. O terapeuta pode acessar relatórios que mostram tendências, identificam melhoras ou regressões, e auxiliam na tomada de decisões sobre ajustes nos planos terapêuticos. O módulo implementa índices otimizados para consultas por paciente e data, garantindo que a geração de relatórios seja rápida mesmo com grandes volumes de dados históricos.

### Gerenciamento de Arquivos (Files)

O módulo Files complementa o sistema permitindo o upload e armazenamento de documentos e mídias relacionadas aos usuários, pacientes ou sessões. Arquivos como laudos médicos, fotos, vídeos de execução de exercícios ou documentos de consentimento podem ser associados às entidades correspondentes, criando um repositório completo de informações sobre cada paciente.

Cada arquivo armazenado mantém referências opcionais ao usuário, paciente ou sessão relacionada, além de informações sobre o tipo MIME e caminho de armazenamento. O módulo implementa índices otimizados para permitir buscas rápidas de todos os arquivos de um paciente ou de uma sessão específica, facilitando o acesso a documentação relevante durante consultas e análises.

### Fluxo de Uso

O funcionamento típico do sistema segue um fluxo integrado entre os módulos. Inicialmente, um terapeuta se registra e autentica no sistema através do módulo Auth. Uma vez autenticado, utiliza o módulo Patients para cadastrar seus pacientes, incluindo todas as informações médicas e pessoais relevantes. Para cada paciente, o terapeuta cria um ou mais planos terapêuticos através do módulo Plans, selecionando exercícios do catálogo disponível no módulo Exercises-Shap e customizando os parâmetros de cada exercício de acordo com as capacidades e necessidades do paciente. O terapeuta também pode agendar consultas através do módulo Appointments, organizando sua agenda de atendimentos.

No dia da consulta, o terapeuta cria uma nova sessão através do módulo Sessions, opcionalmente vinculando-a ao agendamento e ao plano terapêutico previamente criado. Antes de iniciar, o sistema verifica o status dos dispositivos através do módulo Devices, garantindo que os sensores estão conectados e funcionando adequadamente. O terapeuta então inicia a sessão, e durante a execução, o módulo Sessions coordena a apresentação sequencial dos exercícios, enquanto o módulo Telemetry recebe e armazena continuamente os dados capturados pelos sensores.

O terapeuta pode adicionar observações em tempo real sobre o desempenho ou queixas do paciente. Ao final, a sessão é finalizada e o sistema calcula automaticamente métricas de desempenho. Posteriormente, o terapeuta pode acessar o módulo Reports para visualizar análises agregadas e acompanhar a evolução do paciente ao longo de múltiplas sessões, utilizando essas informações para ajustar os planos terapêuticos conforme necessário. Documentos relevantes podem ser anexados através do módulo Files em qualquer momento do tratamento.

---

## Compilador e Analisador Léxico

O sistema RehabSense inclui um compilador customizado para uma linguagem de programação própria, projetada especificamente para facilitar a criação de programas de exercícios de reabilitação por profissionais de saúde. Esta linguagem permite que terapeutas escrevam scripts de forma mais intuitiva, sem necessidade de conhecimento profundo em programação, enquanto mantém a flexibilidade necessária para criar rotinas de exercícios complexas e personalizadas.

O compilador é composto por dois componentes principais: o **Analisador Léxico**, responsável pela primeira fase da compilação (análise léxica), e a **API do Compilador**, que expõe os serviços de compilação através de endpoints REST. O analisador léxico transforma o código fonte escrito na linguagem RehabSense em uma sequência de tokens que podem ser posteriormente processados por fases subsequentes do compilador (análise sintática e semântica).

### Linguagem RehabSense

A linguagem RehabSense foi projetada com sintaxe inspirada em linguagens modernas como Python e JavaScript, equilibrando simplicidade e expressividade. A linguagem suporta estruturas de controle fundamentais, tipos de dados comuns, funções nativas para entrada e saída, e construções específicas para definição de exercícios de reabilitação.

#### Palavras-chave e Estruturas de Controle

A linguagem oferece palavras-chave para controle de fluxo como `if`, `else`, `for` e `in` para iterações, além de suporte a tratamento de exceções através de `try` e `catch`. Para organização de código, a linguagem suporta definição de funções através de `function` e classes através de `class`. Comandos de controle de fluxo como `continue`, `break` e `return` permitem controle fino sobre a execução do programa. A palavra-chave `import` e `from` possibilitam modularização do código através de importação de componentes externos.

#### Sistema de Tipos

O sistema de tipos inclui tipos primitivos como `int` para números inteiros, `float` para números com ponto flutuante, `str` para strings de texto, e `bool` para valores booleanos. Para estruturas de dados, a linguagem oferece `lista` para arrays dinâmicos, `tupla` para coleções imutáveis, e `dict` para dicionários/mapas. O tipo `void` é usado para funções que não retornam valor, e o literal `null` representa ausência de valor.

#### Modificadores e Visibilidade

Variáveis podem ser declaradas como `const` para indicar imutabilidade. A linguagem suporta modificadores de visibilidade `public` e `private` para controlar o acesso a membros de classes e funções. O operador de atribuição com tipo `:=` permite declaração e inicialização simultânea com inferência de tipo.

#### Operadores

O conjunto completo de operadores aritméticos está disponível: `+`, `-`, `*`, `/` para operações básicas, `//` para divisão inteira, `%` para módulo, e `**` para exponenciação. Operadores de atribuição compostos como `+=`, `-=`, `*=` e `/=` simplificam operações incrementais.

Os operadores relacionais incluem `==` para igualdade, `!=` para diferença, `>`, `<`, `>=` e `<=` para comparações. Operadores lógicos `&&` para AND, `||` para OR, e `!` para negação permitem construção de expressões booleanas complexas. O operador ternário é suportado através de `?`.

#### Literais e Delimitadores

A linguagem suporta literais de string com aspas simples ou duplas, incluindo f-strings para interpolação de variáveis. Literais numéricos suportam inteiros e floats com notação decimal. Literais booleanos são representados por `true` e `false`.

Delimitadores incluem chaves `{}` para blocos de código, parênteses `()` para expressões e chamadas de função, colchetes `[]` para acesso a arrays e listas. Pontuação como `:` para definições, `;` para separação de comandos, `,` para listas de parâmetros, `.` para acesso a membros, e `..` para ranges completam a sintaxe.

#### Funções Nativas

Para interação básica, a linguagem oferece `print` para saída sem quebra de linha, `println` para saída com quebra de linha, e `input` para entrada de dados do usuário. Essas funções facilitam a criação de interfaces simples para configuração de exercícios.

### Analisador Léxico

O analisador léxico é a primeira fase do processo de compilação e tem como responsabilidade transformar o código fonte bruto em uma sequência estruturada de tokens. Um token representa a menor unidade significativa do código, como uma palavra-chave, um identificador, um operador ou um literal. O analisador é implementado em Python e opera através de uma varredura linear do código fonte, identificando padrões e classificando cada elemento encontrado.


### API do Compilador

A API do Compilador é construída utilizando FastAPI, um framework Python moderno e de alta performance para construção de APIs RESTful. Ela expõe os serviços do analisador léxico através de endpoints HTTP, permitindo que o frontend Electron envie código fonte para análise e receba os tokens resultantes ou mensagens de erro detalhadas.

#### Arquitetura da API

A API é implementada como um serviço independente que roda em um container Docker separado, seguindo o princípio de microsserviços. Isso permite que o serviço de compilação seja escalado, atualizado e mantido independentemente do backend principal da aplicação. A comunicação entre o frontend e a API ocorre através de requisições HTTP padrão, com o frontend enviando código fonte e recebendo resultados de análise.

O servidor utiliza Uvicorn como servidor ASGI (Asynchronous Server Gateway Interface), proporcionando suporte nativo a operações assíncronas e alta concorrência. A API é configurada com CORS (Cross-Origin Resource Sharing) permissivo durante o desenvolvimento, permitindo que o aplicativo Electron faça requisições cross-origin. Em produção, as políticas de CORS devem ser restritas para incluir apenas as origens autorizadas.

#### Endpoint de Análise Léxica

O endpoint principal da API é `POST /analyze`, que recebe um arquivo com extensão `.to` (convenção para arquivos escritos na linguagem RehabSense) e retorna o resultado da análise léxica. O endpoint espera que o arquivo seja enviado através de multipart/form-data, o padrão para upload de arquivos via HTTP.

Quando uma requisição chega, a API primeiro valida que o arquivo possui a extensão correta. Se o arquivo não termina com `.to`, um erro 415 (Unsupported Media Type) é retornado com detalhes sobre o tipo de arquivo esperado. Esta validação precoce evita processamento desnecessário de arquivos inválidos.

Para arquivos válidos, o conteúdo é lido e decodificado como UTF-8. Uma instância do AnalisadorLexico é criada com este conteúdo e o nome do arquivo, e o método `getTokens()` é invocado para realizar a análise. Se a análise for bem-sucedida, os tokens são convertidos para formato texto através da função `tokens_para_texto()`, que gera uma representação legível onde cada linha contém um token no formato `(TIPO VALOR LINHA)`. Este resultado é retornado como um arquivo de texto simples com headers HTTP que sugerem o download do arquivo, seguindo a convenção de nomenclatura `nome_original_tokens.txt`.

#### Tratamento de Erros Léxicos

Se durante a análise o analisador léxico detectar um erro (como um caractere inválido, string não fechada, ou número mal formatado), ele lança uma LexicalException contendo informações detalhadas sobre o problema. A API captura esta exceção e a transforma em uma resposta HTTP 400 (Bad Request) com um corpo JSON estruturado contendo todos os detalhes do erro: o tipo de erro ("Erro Léxico"), a mensagem descritiva, a linha e coluna onde o erro ocorreu, o caractere problemático, o arquivo sendo analisado, e a mensagem formatada completa.

Este formato estruturado permite que o frontend exiba o erro de forma clara ao usuário, destacando exatamente onde e o que causou o problema. O terapeuta pode assim corrigir o código e tentar novamente, criando um ciclo de feedback rápido que facilita o aprendizado da linguagem.

#### Outros Erros

Além de erros léxicos, a API também trata erros de codificação. Se o arquivo não estiver em UTF-8 ou contiver caracteres inválidos, um erro 400 é retornado com mensagem específica sobre o problema de codificação. Para erros inesperados que não se encaixam nas categorias anteriores, a API retorna um erro 500 (Internal Server Error) com uma mensagem genérica, garantindo que a aplicação não trave mesmo em situações excepcionais.

#### Endpoints Auxiliares

A API expõe dois endpoints auxiliares para monitoramento e documentação. O endpoint `GET /` retorna informações básicas sobre a API, incluindo versão e lista de endpoints disponíveis, servindo como ponto de entrada para exploração da API. O endpoint `GET /health` retorna o status de saúde do serviço, sendo usado pelo Docker Compose para verificar se o container está operacional e pronto para receber requisições. Este health check permite que o orquestrador de containers tome decisões sobre reinicialização ou balanceamento de carga.

A documentação interativa da API é automaticamente gerada pelo FastAPI e disponibilizada em `GET /docs`, utilizando a interface Swagger UI. Esta documentação permite testar os endpoints diretamente pelo navegador, visualizar schemas de dados, e entender os formatos de requisição e resposta esperados, sendo uma ferramenta valiosa durante o desenvolvimento e depuração.

### Integração com o Frontend

A integração entre o frontend Electron e a API do compilador ocorre através da página de Programação de Exercícios, onde terapeutas podem escolher entre dois modos de criação: modo de blocos visuais ou modo de código.

#### Modo de Código

No modo de código, o terapeuta escreve scripts na linguagem RehabSense diretamente em um editor de texto. Quando o botão "Buildar" é clicado, o frontend cria um objeto Blob contendo o código digitado, converte este blob em um objeto File com o nome `codigo.to`, e o adiciona a um FormData. Este FormData é então enviado via requisição POST para o endpoint `/analyze` da API do compilador.

O frontend utiliza a API Fetch nativa do JavaScript para realizar a requisição, incluindo o token de autenticação JWT no header Authorization. Se a requisição falhar com status 401 (não autorizado), o frontend automaticamente tenta renovar o token de acesso e repete a requisição. Esta lógica de renovação automática garante que a sessão do usuário não seja interrompida por expirações de token.

#### Exibição de Resultados

Se a análise for bem-sucedida, o frontend recebe o texto contendo todos os tokens identificados. Este texto é exibido em uma área de resultado com formatação monoespaçada, permitindo que o terapeuta visualize a representação tokenizada de seu código. Cada linha mostra um token no formato `(TIPO VALOR LINHA)`, proporcionando feedback sobre como o compilador está interpretando o código escrito.

Se ocorrer um erro léxico, o frontend processa o objeto JSON de erro retornado pela API e exibe uma mensagem formatada ao usuário. A interface mostra o tipo de erro, a mensagem descritiva, e a localização precisa (linha, coluna, caractere). Esta informação é apresentada em um formato visualmente destacado, usando cores de alerta e ícones que chamam a atenção para o problema. A combinação de feedback visual claro e informações detalhadas permite que mesmo usuários com pouca experiência em programação identifiquem e corrijam erros rapidamente.

#### Configuração de Segurança

Para que a comunicação entre o Electron e a API funcione corretamente, o Content Security Policy (CSP) do arquivo `index.html` do frontend deve permitir conexões à URL da API do compilador. A diretiva `connect-src` inclui explicitamente `http://localhost:8000` (e `https://localhost:8000` para ambientes de desenvolvimento com SSL), garantindo que o navegador embutido no Electron permita as requisições cross-origin necessárias.

As variáveis de ambiente do frontend são configuradas para apontar para a URL correta da API do compilador. No desenvolvimento local, `VITE_COMPILER_API_URL` é configurada como `http://localhost:8000`. Em produção, esta variável deve ser ajustada para apontar para o endereço do serviço de compilação em produção, permitindo que a mesma base de código funcione em diferentes ambientes sem modificações.

#### Fluxo Completo

O fluxo completo de uso da funcionalidade de compilação começa quando o terapeuta navega para a página de Programação de Exercícios e seleciona o modo de código. Ele digita ou cola um script na linguagem RehabSense no editor de texto. Ao clicar em "Buildar", o frontend valida que há código para compilar, cria o arquivo temporário, e envia a requisição para a API.

A API recebe o arquivo, extrai seu conteúdo, e invoca o analisador léxico. O analisador processa o código caractere por caractere, identificando tokens e verificando a sintaxe léxica. Se tudo estiver correto, a lista de tokens é gerada e convertida para formato texto, que é retornado ao frontend. O frontend exibe estes tokens ao usuário com uma mensagem de sucesso.

Se houver algum erro léxico, o analisador lança uma exceção que é capturada pela API, transformada em um objeto JSON estruturado, e retornada com status 400. O frontend detecta o erro, extrai as informações relevantes, e as exibe de forma amigável ao usuário. O terapeuta pode então corrigir o problema apontado e tentar novamente, iterando até que o código esteja léxicamente correto.

---

## Frontend

O frontend da IDE RehabSense foi construído como uma aplicação Electron, React e Vite, permitindo que o terapeuta execute o ambiente diretamente no desktop e acesse todos os fluxos mesmo sem abrir o navegador. A camada de apresentação reside em `src/frontend/src/renderer`, utiliza Material UI 7, Styled Components e Tailwind para estilização, enquanto os processos `main` e `preload` do Electron (pasta `src/frontend/src/main`) expõem integrações com o sistema operacional, como comunicação Bluetooth com a luva sensorizada.

### Arquitetura da interface

- **Roteamento protegido**: `App.tsx` declara rotas públicas (Login/Registro) e privadas envolvidas por `PrivateRoute`, que só renderiza o `DashboardLayout` quando o `AuthContext` confirma tokens válidos (`authService.ts`).
- **Layout responsivo**: `DashboardLayout.tsx` une `Sidebar`, cabeçalhos e conteúdo principal, aplicando media queries do MUI para colapsar a navegação e liberar espaço em telas menores.
- **Serviços REST**: Em `src/frontend/src/renderer/services` estão os clientes de pacientes, exercícios, planos, sessões, agenda e compilação. Cada serviço injeta o token de acesso via `getApiInstance()` (axios com interceptor de refresh automático) e trata erros de forma resiliente.
- **Ativos de referência**: as telas mapeadas nesta sprint estão registradas em `artefatos/assets/ide_versao1/`. Cada seção abaixo aponta para os arquivos correspondentes para facilitar a inspeção visual.

### Parte A – Gestão de Exercícios pelo Terapeuta

<div align="center">
<sub>Figura 1 - Pacientes</sub>

![Pacientes](/artefatos/assets/ide_versao1/11.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>

</div>

<div align="center">
<sub>Figura 2 - Cadastrar Pacientes</sub>

![Pacientes](/artefatos/assets/ide_versao1/12.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>

</div>

<div align="center">
<sub>Figura 3 - Dashboard</sub>

![Dashboard](/artefatos/assets/ide_versao1/13.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>

</div>

**RF01 – Cadastro de Prontuário.** As telas `Pacientes.tsx` e `NovoPaciente.tsx` (assets `11.png`, `12.png` e `13.png`) permitem listar, filtrar e cadastrar prontuários completos. O formulário cobre dados pessoais, condições clínicas, ocupação e observações. A validação mínima de campos obrigatórios impede envios vazios, e o botão “Salvar” só é liberado após os requisitos básicos (nome) estarem preenchidos. O serviço `patientsService.createPatient` envia o payload ao backend autenticado.

<div align="center">
<sub>Figura 4 - Programação de Exercícios </sub>

![Programação de Exercícios ](/artefatos/assets/ide_versao1/8.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>

</div>

<div align="center">
<sub>Figura 5 - Execução da Sessão </sub>

![Execução da Sessão](/artefatos/assets/ide_versao1/9.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>

</div>

**RF02 – Criação de Atividade.** Em `Programacao.tsx` (assets `8.png` e `9.png`) o terapeuta monta sequências arrastando/selecionando padrões SHAP, parametrizando força, duração e repetições via componentes MUI (`Slider`, `TextField`). Cada exercício é persistido localmente até o envio para a API (`exercisesService.createExercise`), garantindo edição incremental.

**RF03 – Geração de Código-Fonte.** O mesmo componente possui um modo “Código”, que renderiza um editor textual (`TextField multiline`) onde o terapeuta pode gerar ou revisar a versão textual do protocolo. Ao acionar “Buildar”, o código é enviado ao endpoint `/compile` do compilador léxico e o retorno (tokens válidos ou erros) aparece na lateral, permitindo validar o que será submetido.

<div align="center">
<sub>Figura 6 - Resumo da Sessão</sub>

![Resumo da Sessão](/artefatos/assets/ide_versao1/4.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>

</div>

<div align="center">
<sub>Figura 7 - Histórico da Sessão </sub>

![Historico](/artefatos/assets/ide_versao1/5.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>

</div>

<div align="center">
<sub>Figura 8 - Agenda</sub>

![Agenda](/artefatos/assets/ide_versao1/6.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>

</div>

<div align="center">
<sub>Figura 9 - Métricas do Paciente </sub>

![Agenda](/artefatos/assets/ide_versao1/10.png)

<sup> Fonte: material produzido pelos autores (2025)</sup>

</div>

**RF04 – Feedback Visual.** Toda ação crítica gera feedback imediato: `Snackbar` informa sucessos/erros (“Exercício adicionado”, “Duração inválida”), cards exibem progresso de sessão (`RehabilitationSession.tsx`, asset `10.png`), heatmaps de sensores em `ConfiguracoesLuva.tsx` (asset `3.png`) apresentam barras de integridade e estados (“Ótimo”, “Desconectado”). Os dashboards de pacientes e sessões (assets `4.png`, `5.png`, `6.png` e `10.png`) trazem KPIs e estados de cada passo, reforçando visualmente o status da atividade.

**RNF01 – Usabilidade.** A paleta reduzida (#1A535C, #4ECDC4, cinzas neutros) mantém consistência visual. Componentes responsivos e cards autoexplicativos (ícones + legendas) guiam o terapeuta em fluxos lineares, evitando sobrecarga cognitiva.

**RNF02 – Acessibilidade.** Inputs e botões possuem `aria-labels` (ex.: sliders e campos numéricos da Programação), foco visível e navegação completa por teclado. Alerts usam `role="alert"` e os contrastes (texto escuro sobre fundo claro, botões com contraste > 4.5:1) seguem WCAG 2.1 AA. O atalho flutuante (ícone em azul visível nas telas) centraliza recursos adicionais de acessibilidade do sistema operacional. A aplicação integra o **VLIBRAS** (Visualizador de Libras), um plugin de acessibilidade que converte conteúdo audiovisual para Língua Brasileira de Sinais (Libras), permitindo que usuários surdos acessem plenamente as funcionalidades da IDE através de um avatar 3D que interpreta as instruções e feedback do sistema.

**RNF03 – Clareza de Mensagens.** Textos voltados ao terapeuta (“Selecione um padrão e configure os parâmetros”, “Erro ao salvar programa”) evitam termos de compiladores. Mesmo os erros do analisador léxico são traduzidos para sentenças simples antes de aparecerem no painel.

**RNF04 – Documentação de Interface.** Esta seção, junto às capturas contidas em `artefatos/assets/ide_versao1`, descreve os componentes críticos (botões, tabelas, editor, gráficos) e seus comportamentos esperados, permitindo que avaliadores e desenvolvedores entendam o que foi implementado sem ler o código.

#### Interação e acessibilidade (Peso 3,0)

- **Mecanismo ativo:** a IDE oferece alternância de modos (Blocos/Código) controlável por teclado e leitor de tela, e o widget lateral permite acionar macros de acessibilidade do sistema. As principais interações foram instrumentadas com labels, estados `:focus` contrastantes e botões de grande área clicável.
- **Feedback visual e textual:** cada ação retorna snackbar, mudança de cor ou chips de status. Na execução da sessão, barras de progresso, chips de conclusão e mensagens “✓ OK” versus “↑ Aumentar” orientam o terapeuta sem contato direto com o código.
- **Resultados compreensíveis:** o painel léxico converte tokens e erros em blocos textuais (“Linha 3 | Coluna 12”) e ícones (✅/❌), mantendo o profissional longe de logs difíceis de serem identificados. Na agenda e resumo de sessões os resultados aparecem como “8 exercícios • 45 min • 87 % sucesso”, traduzindo métricas técnicas em indicadores clínicos.

### Parte B – Uso da IDE pelo Desenvolvedor

**Vídeo do Compilador Integrado** [Link do Vídeo](https://drive.google.com/file/d/1yUouPJNDfGVMsk-e5rNTFyb-GVDcJkdP/view?usp=sharing)

**RF05 – Visualização de Código.** O editor embutido exibe o código gerado automaticamente e permite copiar/ajustar instruções antes de enviar ao compilador. Mesmo quando o terapeuta trabalha em “Blocos”, o sistema mantém o espelho textual na aba “Código”, atendendo ao requisito de visualizar o fonte.

**RF06 – Integração com o analisador léxico.** A função `compileCode` em `Programacao.tsx` usa `fetch` para enviar o corpo `{ code }` ao endpoint `${API_CONFIG.BASE_URL}/compile` autenticado. Tokens e mensagens retornam como texto simples ou JSON tratável; autenticação expirada aciona `authService.refreshAccessToken()` automaticamente.

**RF07 – Feedback de erros léxicos.** O painel de resultado mostra o tipo do erro (`compileError.error`), mensagem legível e metadados (linha, coluna, caractere, arquivo) quando presentes. Isso garante rastreabilidade mínima mesmo antes de existirem ferramentas de debugging completas.

**RF08 – Prevenção de falhas.** Toda interação valida entradas antes da requisição (limites de força/duração/repetições, obrigatoriedade de padrão selecionado, código não-vazio). Em caso de falha na API, o sistema cancela estados “loading”, mostra mensagens amigáveis e mantém os dados no cliente, evitando travamentos da IDE.

#### Implementação do fluxo funcional (Peso 2,0)

(a) O fluxo mínimo parte do cadastro de exercícios visuais, gera o código equivalente e envia para análise léxica.  
(b) Os resultados retornam ordenados e com cores consistentes (verde para sucesso, vermelho para erro), usando tipografia monoespaçada para tokens e tipografia regular para descrições clínicas.  
(c) Logs básicos foram mantidos: `src/frontend/src/renderer/main.tsx` registra o bootstrap da aplicação e `services/bluetooth.ts` loga conexões, leituras e erros com o ESP32, permitindo rastrear entradas e saídas durante testes.

#### Documentação técnica (Peso 0,5)

- **Código-fonte documentado:** `Programacao.tsx` traz blocos de comentários detalhando o objetivo de cada função (ex.: “FUNÇÃO: Compilar Código Customizado”), parâmetros e feedback esperado. Serviços (`authService`, `patientsService`, `sessionsService`, `bluetooth.ts`) possuem comentários descritivos nos helpers e interfaces.
- **README e guias de execução:** o repositório contém `README.md` geral e o `AUTH_INTEGRATION_README.md` específico do frontend. Para executar a IDE, basta acessar `src/frontend`, instalar dependências (`npm install`) e iniciar com `npm run start`, desde que a variável `VITE_API_URL` aponte para o backend descrito na seção anterior.

### Telas mapeadas

| Fluxo | Asset | Descrição |
| --- | --- | --- |
| Login e onboarding | `assets/ide_versao1/1.png` | Tela dividida entre imagem institucional e formulário com link de cadastro e acessibilidade. |
| Dashboard + KPIs | `assets/ide_versao1/13.png` | Visão geral com cards de pacientes ativos, sessões da semana e taxa de progresso. |
| Gestão de pacientes | `assets/ide_versao1/11.png`, `assets/ide_versao1/12.png` | Lista filtrável, detalhamento clínico e formulário completo de prontuário. |
| Configuração da luva | `assets/ide_versao1/3.png` | Cartões para pareamento Bluetooth, teste de servidor e diagnóstico de sensores. |
| Agenda e sessões | `assets/ide_versao1/6.png`, `assets/ide_versao1/5.png`, `assets/ide_versao1/4.png` | Calendário semanal, histórico e resumo de sessões com KPIs. |
| Programação visual/código | `assets/ide_versao1/7.png`, `assets/ide_versao1/8.png`, `assets/ide_versao1/9.png` | Alternância Blocos/Código, parametrização SHAP, feedbacks de compilação. |
| Execução em tempo real | `assets/ide_versao1/10.png` | Monitoramento da sessão com progresso, força alvo x atual e leituras do dispositivo. |

Essas evidências demonstram que o frontend atende aos requisitos funcionais e não funcionais da Sprint 2, oferecendo um fluxo consistente entre terapeuta e desenvolvedor e mantendo a integração com o analisador léxico em andamento.
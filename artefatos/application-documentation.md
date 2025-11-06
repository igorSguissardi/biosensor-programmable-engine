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

O módulo Sessions é o núcleo operacional do sistema, orquestrando todo o processo de uma sessão de reabilitação desde sua criação até sua conclusão. Uma sessão representa um encontro entre terapeuta e paciente onde exercícios específicos são executados e monitorados. O ciclo de vida de uma sessão passa por diferentes estados: CREATED quando está criada e aguardando início, RUNNING quando está em execução, COMPLETED quando finalizada com sucesso, e CANCELLED quando cancelada.

A rota `POST /sessions` cria uma nova sessão vinculada a um paciente e opcionalmente a um plano terapêutico e agendamento. A rota `GET /sessions` lista todas as sessões com suporte a paginação e filtros, enquanto `GET /sessions/:id` retorna detalhes completos da sessão incluindo exercícios e observações. Para atualizar informações da sessão utiliza-se `PATCH /sessions/:id`, e para remover uma sessão que ainda não foi iniciada, a rota `DELETE /sessions/:id` está disponível.

Durante a execução de uma sessão, várias rotas específicas coordenam o fluxo de trabalho. A rota `POST /sessions/:id/start` inicia a execução, mudando o status para RUNNING. A rota `POST /sessions/:id/next-exercise` retorna o próximo exercício a ser executado na sequência, permitindo que a aplicação frontend guie o paciente pelos exercícios. A rota `POST /sessions/:id/exercises` permite adicionar um novo exercício à sessão caso seja necessário ajustar o plano durante a execução.

A rota `POST /sessions/:id/telemetry` recebe e armazena dados de telemetria dos sensores em tempo real, sendo chamada continuamente enquanto o paciente executa os exercícios. A rota `POST /sessions/:id/complete` finaliza a sessão, calculando métricas e mudando o status para COMPLETED. Se necessário cancelar prematuramente, a rota `POST /sessions/:id/cancel` está disponível. A rota `POST /sessions/:id/observations` permite ao terapeuta adicionar observações textuais durante ou após a sessão, e finalmente `GET /sessions/:id/summary` retorna um resumo consolidado da sessão com todas as métricas calculadas.

O módulo Sessions se comunica constantemente com o módulo Telemetry para armazenar leituras dos sensores. Cada exercício executado gera múltiplos pontos de dados que são salvos com timestamps precisos, permitindo análise detalhada posterior. O módulo também calcula automaticamente métricas como taxa de sucesso e força média aplicada. As observações adicionadas pelo terapeuta são armazenadas separadamente e vinculadas à sessão, permitindo anotações contextuais sobre o desempenho do paciente ou eventos relevantes durante a execução.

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

## Frontend

*Documentação do frontend será adicionada em breve.*

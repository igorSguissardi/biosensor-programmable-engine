# Documentação da Aplicação - Versão 2.0

**Nota Importante:** Este documento apresenta as melhorias e aprimoramentos implementados no **frontend** da IDE RehabSense durante a **Sprint 2**. Para informações completas sobre o **backend**, **compilador** e **funcionalidades base** da aplicação, consulte a [**Documentação da Versão 1.0 (ide_versao1.md)**](./ide_versao1.md).

---

## Sobre esta Versão

Esta documentação complementa a [versão anterior](./ide_versao1.md) e foca exclusivamente nas **melhorias de acessibilidade e experiência do usuário** implementadas no frontend. O backend e o compilador mantêm a mesma estrutura documentada na versão 1.0, portanto, não serão repetidos aqui.

### O que há de novo na Versão 2.0

A **Sprint 2** trouxe melhorias significativas focadas em tornar a IDE RehabSense mais **inclusiva** e **acessível** para todos os usuários, especialmente pessoas com deficiências visuais, motoras ou cognitivas. Todas as melhorias foram implementadas seguindo as diretrizes **WCAG 2.1 (Web Content Accessibility Guidelines)**. As principais melhorias implementadas incluem a conformidade total com o requisito **RNF06 - Acessibilidade WCAG 2.1 Nível AA**, a introdução de um modo de **alto contraste** com paleta de cores otimizada, a funcionalidade de **ajuste de tamanho de fonte** em três níveis, suporte completo para **navegação por teclado**, a implementação de **skip links** para navegação rápida, o uso extensivo de atributos **ARIA e semântica** para leitores de tela e a criação de uma **documentação de testes** detalhada para validar os recursos de acessibilidade.

---

## Estrutura da Documentação

### Seções Mantidas da Versão 1.0

As seções que descrevem o **Backend Completo** (incluindo Autenticação, gestão de Usuários, Pacientes, Planos Terapêuticos, Agendamentos, Sessões, Dispositivos, Telemetria, Relatórios e Arquivos) e o **Compilador e Analisador Léxico** (Linguagem RehabSense, Analisador Léxico, API e integração com o frontend) permanecem **inalteradas** e podem ser consultadas na [documentação anterior](./ide_versao1.md).

### Seções Atualizadas nesta Versão

Esta documentação apresenta detalhes sobre as melhorias de acessibilidade no **Frontend**, os requisitos funcionais aprimorados com esses recursos e a nova **documentação de testes** de acessibilidade.

---

## Frontend - Melhorias de Acessibilidade (Sprint 2)

### Contexto e Arquitetura Base

O frontend da IDE RehabSense, construído como uma aplicação **Electron + React + Vite**, mantém sua arquitetura original documentada na [versão 1.0](./ide_versao1.md), utilizando **Material UI 7**, **Styled Components** e **Tailwind CSS**. A estrutura de roteamento protegido, layout responsivo, serviços REST com refresh automático de token e processos Electron para integração com o sistema operacional continuam sendo a base da aplicação.

### Visão Geral das Melhorias

Na **Sprint 2**, o frontend recebeu melhorias significativas em **acessibilidade**, elevando a conformidade com as diretrizes **WCAG 2.1 Nível AA** e implementando parcialmente o **Nível AAA**. Estas melhorias garantem que a aplicação seja utilizável por pessoas com diferentes necessidades, seguindo os princípios de ser **perceptível, operável, compreensível e robusta**.

### Arquitetura de Acessibilidade

A implementação de acessibilidade foi estruturada em três camadas: uma **camada de contexto** para gerenciamento global de preferências, uma **camada de componentes** reutilizáveis com suporte a acessibilidade e uma **camada de aplicação** que integra esses recursos em todas as páginas.

#### 1. Context de Acessibilidade (`AccessibilityContext.tsx`)

O sistema de acessibilidade é um contexto React, localizado em `src/frontend/src/renderer/context/AccessibilityContext.tsx`. Ele gerencia de forma centralizada o estado global de acessibilidade, como o modo de alto contraste e o tamanho da fonte. Suas responsabilidades incluem persistir as preferências do usuário no `localStorage` do navegador, aplicar essas configurações automaticamente em toda a aplicação e fornecer hooks para que os componentes filhos possam consumir e modificar esses estados. As preferências são salvas com as chaves `rehabsense-high-contrast` e `rehabsense-font-size` e aplicadas dinamicamente ao elemento `<html>` através de atributos `data-`, permitindo que estilos CSS globais ajustem a aparência da interface em tempo real.

#### 2. Menu de Acessibilidade (`AccessibilityMenu.tsx`)

Um componente de menu, localizado em `src/frontend/src/renderer/components/AccessibilityMenu.tsx`, oferece uma interface visual para o usuário ajustar suas preferências. Ele se manifesta como um **botão flutuante** com um ícone de acessibilidade, sempre visível no canto inferior direito da tela. Ao ser clicado, um menu dropdown exibe as opções, incluindo um **toggle para o modo de alto contraste** e um **seletor de tamanho de fonte** com três níveis. O próprio menu é totalmente acessível, com labels ARIA, navegação por teclado e indicadores de foco. Ele consome o contexto de acessibilidade para ler e atualizar as preferências do usuário.

#### 3. Skip Link (`SkipLink.tsx`)

Para facilitar a navegação por teclado, um componente de "skip link" foi implementado em `src/frontend/src/renderer/components/SkipLink.tsx`. Este link, invisível por padrão, torna-se visível ao receber foco via Tab e permite que usuários de leitores de tela ou teclado pulem diretamente para a área de conteúdo principal da página, identificada pelo `id="main-content"`. Isso evita a necessidade de navegar repetitivamente por menus e barras laterais a cada mudança de página. O link é estilizado para ter alto contraste e um z-index elevado, garantindo sua visibilidade quando focado.

### Estilos de Alto Contraste

Um arquivo CSS dedicado, `src/frontend/src/renderer/styles/accessibility.css`, define todas as regras de estilo para o modo de alto contraste. Seguindo as diretrizes WCAG 2.1 Nível AAA, foi criada uma paleta de cores com contraste de 21:1, utilizando preto puro para o fundo, branco para o texto, e amarelo e ciano vibrantes para elementos primários, bordas e indicadores de foco. Os estilos são aplicados globalmente usando um seletor de atributo (`html[data-high-contrast="true"]`) e a diretiva `!important` para sobrescrever os estilos do Material UI, garantindo que o modo de alto contraste tenha sempre precedência sobre a aparência padrão.

### Estilos de Tamanho de Fonte

O ajuste do tamanho da fonte é controlado por uma escala multiplicadora no elemento raiz `<html>`. São oferecidos três tamanhos: "pequeno" (87.5% do tamanho base), "médio" (100%, o padrão) e "grande" (125%). Como todos os componentes da aplicação utilizam unidades relativas como `rem` e `em`, a mudança no `font-size` da raiz escala proporcionalmente todos os textos e elementos da interface, mantendo a harmonia do layout.

### Navegação por Teclado

Foi realizada uma auditoria completa para garantir que todos os elementos interativos sejam acessíveis por teclado. Elementos nativos como botões e links funcionam por padrão, enquanto componentes customizados receberam um `tabIndex={0}` e handlers de eventos para as teclas "Enter" e "Espaço". A ordem de foco segue a estrutura lógica do DOM, e modais foram configurados para "prender" o foco, impedindo a navegação para elementos fora deles enquanto estiverem abertos. Por exemplo, botões customizados foram implementados com o `role="button"` e um evento `onKeyDown` que dispara a ação do botão ao pressionar "Enter" ou "Espaço".

### ARIA Labels e Semântica

Para garantir que os leitores de tela comuniquem corretamente a função e o estado de cada componente, foram aplicados princípios de semântica HTML e ARIA. Isso inclui o uso de roles semânticos (como `navigation`, `main`, `alert`), labels descritivos que explicam a função de cada controle, comunicação de estados dinâmicos (como `aria-pressed` para botões de toggle) e a explicitação de relações entre elementos com `aria-labelledby`. Ícones puramente decorativos foram marcados com `aria-hidden="true"` para serem ignorados por tecnologias assistivas.

### Feedback Visual Aprimorado

Os indicadores de foco foram aprimorados para serem mais visíveis, com um contorno de 3 pixels que se destaca tanto no modo padrão quanto no de alto contraste. As interações com o mouse também receberam feedback visual claro, com mudanças de cor e transformações sutis em estados de `hover` e `active`. As transições de estado, como a seleção de um item, são animadas suavemente para fornecer um feedback claro da ação do usuário.

### Integração com Componentes Existentes

As melhorias de acessibilidade foram integradas em todas as páginas existentes. O `Dashboard.tsx` agora possui um container de conteúdo principal identificado para o skip link e labels ARIA nos cards de KPI. As telas de `Pacientes.tsx` e `NovoPaciente.tsx` tiveram seus formulários e tabelas adaptados com labels e validação acessível. A página `Programacao.tsx` recebeu roles e estados ARIA nos padrões SHAP, sliders com `aria-valuetext` e feedback de compilação acessível. A sessão de reabilitação e a barra lateral também foram atualizadas para anunciar status e indicar a página atual corretamente.

### Documentação de Testes de Acessibilidade

Um guia completo de testes, localizado em `src/frontend/ACCESSIBILITY_TESTING.md`, foi criado para validar a conformidade das implementações. O documento fornece um checklist de recursos, procedimentos detalhados para testes manuais e com leitores de tela (NVDA, VoiceOver, Orca), e instruções para uso de ferramentas automatizadas como axe DevTools e Lighthouse. Ele serve como uma referência para desenvolvedores, testadores e auditores avaliarem a conformidade da aplicação com os critérios WCAG.

### Conformidade WCAG 2.1

A aplicação atinge conformidade com todos os critérios de Nível A e AA da WCAG 2.1 abordados, como contraste mínimo, redimensionamento de texto, navegação por teclado, ordem de foco, foco visível e uso de ARIA. Além disso, atinge parcialmente o Nível AAA com a implementação de um modo de alto contraste com relação de 21:1.

### Melhorias Futuras

Os próximos passos para aprimorar ainda mais a acessibilidade incluem a implementação de `FocusTrap` em todos os modais, a adição de texto alternativo em todas as imagens, o suporte ao modo de animações reduzidas (`prefers-reduced-motion`), a criação de um tema escuro nativo, a documentação de atalhos de teclado e a implementação de um modo de leitura simplificado para relatórios.

---
## Implementar a parte do compilador aqui ...
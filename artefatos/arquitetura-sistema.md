# Arquitetura do Sistema

## Introdução

Este documento tem como finalidade apresentar a arquitetura completa do sistema RehabSense, especificando detalhadamente os componentes de hardware e software que compõem a solução. A documentação oferece uma visão técnica abrangente da integração entre dispositivos computacionais, sensores e interfaces de comunicação, demonstrando como estes elementos trabalham em conjunto para viabilizar a funcionalidade do sistema. A apresentação é estruturada de forma didática, combinando diagramas visuais e descrições técnicas para facilitar a compreensão da arquitetura proposta e suas respectivas implementações.

## (1) Diagrama de Blocos do Hardware

<br>
<div align="center">
    <sub>Figura 1 - Arquitetura de Hardware</sub>
    <br>
    <img src="./assets/arquitetura-sistema/arquitetura.png" width="100%" alt="Arquitetura de Hardware">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

## (2) Descrição da Arquitetura e Componentes do Sistema

### (1.a) Dispositivos Computacionais

<br>
<div align="center">
    <sub>Figura 2 - Arquitetura de Hardware</sub>
    <br>
    <img src="./assets/arquitetura-sistema/arquitetura.png" width="100%" alt="Arquitetura de Hardware">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>


#### 1.1 ESP32-C3-SUPER-MINI (Sistema Embarcado - Módulo tipo Relógio)
**Funções principais:**
- Aquisição de dados dos sensores de pressão através de pinos ADC (Conversor Analógico-Digital)
- Processamento inicial dos sinais analógicos (filtragem, normalização)
- Gerenciamento do consumo de energia para maximizar vida útil da bateria
- Transmissão dos dados capturados via Bluetooth Low Energy
- Coordenação temporal das leituras dos 12 sensores FSR (6 por luva)

**Componentes de software:**
- **Firmware embarcado customizado** (desenvolvido pelo grupo):
  - Módulo de aquisição de dados (ADC driver)
  - Biblioteca de calibração dos sensores FSR
  - Stack Bluetooth Low Energy (BLE)
  - Gerenciador de energia (sleep modes)
  - Buffer circular para armazenamento temporário de leituras

**Funcionalidades dos componentes:**
- **ADC Driver**: Realiza a conversão analógico-digital dos sinais de pressão dos sensores FSR com taxa de amostragem configurável
- **Biblioteca de calibração**: Converte valores brutos do ADC em unidades de pressão calibradas, compensando variações individuais de cada sensor
- **Stack BLE**: Implementa serviços GATT customizados para transmissão dos dados de pressão em tempo real com baixo consumo energético
- **Gerenciador de energia**: Alterna entre modos ativo e sleep profundo para otimizar consumo da bateria CR2032
- **Buffer circular**: Armazena leituras temporariamente caso a conexão BLE seja interrompida, permitindo sincronização posterior

#### 1.2 Dispositivo Computacional Externo (Smartphone/Tablet/Computador)

<br>
<div align="center">
    <sub>Figura 3 - Arquitetura de Hardware</sub>
    <br>
    <img src="./assets/arquitetura-sistema/arquitetura.png" width="100%" alt="Arquitetura de Hardware">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>

**Funções principais:**
- Recepção dos dados via Bluetooth Low Energy
- Processamento avançado dos padrões de pressão capturados
- Apresentação da interface de usuário
- Armazenamento e sincronização de dados de leitura
- Interpretação dos padrões de toque para funcionalidades do RehabSense

**Componentes de software:**
- **Aplicação RehabSense** (desenvolvida pelo grupo):
  - Cliente BLE para conexão com as luvas
  - Motor de processamento de gestos/padrões
  - Interface de usuário (UI/UX)
  - Sistema de armazenamento local e sincronização cloud

**Funcionalidades dos componentes:**
- **Cliente BLE**: Estabelece conexão com o ESP32, recebe stream de dados dos sensores e gerencia reconexões automáticas
- **Motor de processamento**: Analisa padrões temporais e espaciais de pressão para identificar gestos de leitura, toques e interações
- **Interface de usuário**: Apresenta feedback visual/tátil das interações capturadas e configurações do sistema
- **Sistema de armazenamento**: Persiste dados de sessões de uso, sincroniza com backend para análises e machine learning

### (1.b) Dispositivos de Entrada (Sensores)

<br>
<div align="center">
    <sub>Figura 4 - Arquitetura de Hardware</sub>
    <br>
    <img src="./assets/arquitetura-sistema/arquitetura.png" width="100%" alt="Arquitetura de Hardware">
    <br>
    <sup>Fonte: Material produzido pelos autores (2025)</sup>
</div>
<br>    

#### 2.1 Sensores FSR 402 (12 unidades)
**Funções principais:**
- Captura da força/pressão aplicada em pontos específicos das mãos durante interação
- Detecção de toques nas pontas dos dedos (5 sensores por luva)
- Medição da pressão na região infradigital/palmar (1 sensor por luva)
- Fornecimento de dados analógicos proporcionais à força aplicada

**Localização:**
- **Luva Direita**: 5 FSR nas pontas dos dedos + 1 FSR infradigital
- **Luva Esquerda**: 5 FSR nas pontas dos dedos + 1 FSR infradigital

**Princípio de operação:**
Os sensores FSR 402 são resistores sensíveis à força que diminuem sua resistência quando pressionados. Conectados em circuitos divisores de tensão, geram sinais analógicos lidos pelos pinos ADC do ESP32-C3-SUPER-MINI.

### (1.b) Dispositivos de Saída (Atuadores)

#### 2.2 Interface de Usuário do Dispositivo Externo
**Funções principais:**
- Feedback visual através da tela do dispositivo (smartphone/tablet/computador)
- Feedback tátil através de vibração (quando disponível)
- Feedback sonoro para alertas e notificações
- Indicadores visuais de status da conexão BLE

**Características:**
- **Display**: Apresentação gráfica dos dados de pressão, padrões de toque e configurações
- **Vibração**: Confirmação tátil de gestos reconhecidos e alertas
- **Audio**: Sinais sonoros para feedback de interações e status do sistema
- **LEDs de status**: Indicação visual do estado da bateria e conexão (no módulo ESP32)

### (1.c) e (1.d) Interfaces de Comunicação

#### (1.d) Interface Sensores ↔ ESP32 (Analógica)
- **Tipo**: Conexões analógicas via divisores de tensão
- **Protocolo**: Leitura ADC (10-12 bits de resolução)
- **Conexão física**: Fios têxteis condutivos integrados nas luvas de lã 4 fios, saindo pela parte traseira e conectando ao módulo tipo relógio
- **Características**: 12 canais analógicos independentes, um para cada sensor FSR

#### (1.c) Interface ESP32 ↔ Dispositivo Externo (Sem fio)
- **Tipo**: Bluetooth Low Energy (BLE 5.0)
- **Protocolo**: GATT/ATT (Generic Attribute Profile)
- **Alcance**: Aproximadamente 10 metros
- **Taxa de transmissão**: Configurável (otimizada para baixo consumo)
- **Características**: Conexão sem fio de baixo consumo energético, ideal para dispositivos alimentados por bateria

### (2.a) Principais Funções dos Dispositivos

**Dispositivos Computacionais:**
- **ESP32-C3-SUPER-MINI**: Aquisição, processamento inicial e transmissão de dados dos sensores
- **Dispositivo Externo**: Processamento avançado, interface de usuário e armazenamento de dados

**Dispositivos de Entrada:**
- **Sensores FSR 402**: Captura de força/pressão aplicada durante interações táteis

**Dispositivos de Saída:**
- **Interface de usuário**: Feedback visual, tátil e sonoro para o usuário

### (2.b) Principais Componentes de Software Desenvolvidos pelo Grupo

#### No ESP32-C3-SUPER-MINI:
- **Firmware embarcado customizado RehabSense**:
  - Módulo de aquisição de dados (ADC driver)
  - Biblioteca de calibração dos sensores FSR
  - Stack Bluetooth Low Energy (BLE)
  - Gerenciador de energia (sleep modes)
  - Buffer circular para armazenamento temporário

#### No Dispositivo Externo:
- **Aplicação RehabSense**:
  - Cliente BLE para conexão com as luvas
  - Motor de processamento de gestos/padrões
  - Interface de usuário (UI/UX)
  - Sistema de armazenamento local e sincronização cloud

### (2.c) Funcionalidades e Interações dos Componentes de Software

#### Componentes do Firmware ESP32:
- **ADC Driver**: Realiza conversão analógico-digital dos sinais FSR com taxa configurável
- **Biblioteca de calibração**: Converte valores brutos em unidades de pressão calibradas
- **Stack BLE**: Implementa serviços GATT customizados para transmissão em tempo real
- **Gerenciador de energia**: Alterna entre modos ativo e sleep para otimizar bateria
- **Buffer circular**: Armazena leituras temporariamente durante interrupções de conexão

#### Componentes da Aplicação RehabSense:
- **Cliente BLE**: Estabelece conexão, recebe dados dos sensores e gerencia reconexões
- **Motor de processamento**: Analisa padrões temporais/espaciais para identificar gestos
- **Interface de usuário**: Apresenta feedback visual/tátil das interações capturadas
- **Sistema de armazenamento**: Persiste dados de sessões e sincroniza com backend

#### Interações entre Componentes:
1. **Fluxo de dados**: Sensores → ADC Driver → Calibração → Stack BLE → Cliente BLE → Motor de processamento
2. **Gerenciamento de energia**: Coordenação entre aquisição de dados e modos de economia
3. **Sincronização**: Buffer circular mantém dados durante falhas de conexão para posterior sincronização
4. **Feedback**: Motor de processamento aciona interface de usuário para feedback em tempo real

### 4. Sistema de Alimentação

#### 4.1 Bateria CR2032
- **Tensão nominal**: 3V
- **Capacidade**: ~220mAh
- **Função**: Alimentação do módulo ESP32-C3-SUPER-MINI e sensores
- **Autonomia estimada**: Várias horas de uso contínuo, otimizada através de modos de baixo consumo do ESP32
# 🦾 Guia de Testes de Acessibilidade - RehabSense

Este documento descreve como testar os recursos de acessibilidade implementados no RehabSense seguindo as diretrizes WCAG 2.1.

---

## **✅ Recursos Implementados (RNF06)**

### **1. Alto Contraste (WCAG 1.4.3 - Nível AAA)**
- Toggle para ativar modo de alto contraste
- Paleta de cores com contraste 21:1
- Cores: Preto (#000), Branco (#FFF), Amarelo (#FFFF00), Ciano (#00FFFF)

### **2. Ajuste de Tamanho de Fonte (WCAG 1.4.4)**
- 3 tamanhos: Pequeno (87.5%), Médio (100%), Grande (125%)
- Persistido no localStorage

### **3. Skip Links (WCAG 2.4.1)**
- Link "Pular para conteúdo principal"
- Invisível até receber foco via Tab

### **4. Navegação por Teclado (WCAG 2.1.1)**
- Todos os elementos interativos acessíveis via Tab
- Suporte a Enter e Espaço em elementos customizados
- Focus indicators visíveis (outline 3px)

### **5. ARIA Labels (WCAG 4.1.2)**
- Labels descritivos em todos os controles
- Roles semânticos (button, navigation, alert)
- Estados dinâmicos (aria-pressed, aria-expanded)

---

## **📋 Checklist de Testes Manuais**

### **Teste 1: Navegação por Teclado**

**Como testar:**
1. Abra a aplicação
2. **Pressione Tab** para navegar entre elementos
3. **Pressione Shift+Tab** para voltar
4. **Pressione Enter ou Espaço** para ativar botões/links

**Resultado esperado:**
- ✅ Todos os elementos recebem foco visual claro (outline azul/ciano)
- ✅ Ordem de foco é lógica (topo→baixo, esquerda→direita)
- ✅ Nenhum elemento fica "preso" (keyboard trap)
- ✅ Foco visível em todos os estados

**Páginas para testar:**
- `/dashboard` - Cards e botões de acesso rápido
- `/pacientes` - Lista de pacientes e busca
- `/pacientes/:id/programacao` - Padrões SHAP e parâmetros
- `/pacientes/:id/sessao` - Controles de play/pause/próximo

---

### **Teste 2: Skip Link**

**Como testar:**
1. Abra qualquer página autenticada
2. **Pressione Tab** (primeira vez)
3. Observe o link "Pular para conteúdo principal" aparecer

**Resultado esperado:**
- ✅ Link aparece no topo esquerdo ao receber foco
- ✅ Link tem fundo preto e texto branco
- ✅ Ao clicar/Enter, foco move para `#main-content`
- ✅ Scroll automático para área de conteúdo

---

### **Teste 3: Alto Contraste**

**Como testar:**
1. Abra a sidebar
2. Clique no **ícone de acessibilidade** (♿)
3. Ative o **toggle "Alto Contraste"**

**Resultado esperado:**
- ✅ Fundo muda para preto puro
- ✅ Texto muda para branco
- ✅ Links/destaques ficam amarelos
- ✅ Bordas ficam amarelas
- ✅ Foco fica ciano
- ✅ Contraste de pelo menos 21:1 (AAA)

**Elementos para verificar:**
- Botões (borda amarela, texto amarelo)
- Cards (fundo preto, borda amarela)
- Inputs (fundo preto, borda amarela)
- Sidebar (fundo preto, itens brancos/amarelos)
- Tabelas (células com borda amarela)

---

### **Teste 4: Tamanho de Fonte**

**Como testar:**
1. Abra o menu de acessibilidade
2. Selecione **"Pequeno"**, depois **"Grande"**

**Resultado esperado:**
- ✅ Texto diminui/aumenta proporcionalmente
- ✅ Layout não quebra
- ✅ Scroll automático se necessário
- ✅ Configuração salva no localStorage

**Verificar em:**
- Títulos (h1-h6)
- Corpo de texto (p, span)
- Botões
- Labels de formulário

---

### **Teste 5: ARIA e Semântica**

**Como testar:**
1. Abra as DevTools (F12)
2. Vá para a aba **Accessibility**
3. Inspecione elementos interativos

**Resultado esperado:**
- ✅ Botões têm `role="button"` (ou `<button>`)
- ✅ Links têm texto descritivo (não "clique aqui")
- ✅ Inputs têm `aria-label` ou `<label>`
- ✅ Estados dinâmicos têm ARIA (aria-pressed, aria-expanded)
- ✅ Alerts têm `role="alert"`

**Exemplos:**
```html
<!-- Programacao.tsx - Padrões SHAP -->
<Box
  role="button"
  aria-pressed="true"
  aria-label="Pinça Polpa-Polpa: Polegar e indicador"
/>

<!-- Programacao.tsx - Slider de força -->
<Slider
  aria-label="Força alvo em porcentagem"
  aria-valuetext="50 por cento"
/>
```

---

## **🤖 Testes com Leitores de Tela**

### **Ferramentas:**
- **Windows**: NVDA (gratuito) - https://www.nvaccess.org/
- **macOS**: VoiceOver (nativo) - Cmd+F5
- **Linux**: Orca (gratuito) - `sudo apt install orca`

### **Teste 6: NVDA/VoiceOver**

**Como testar:**
1. Inicie o leitor de tela
2. Navegue pela aplicação usando **Tab** ou **setas**
3. Ouça as descrições de cada elemento

**Resultado esperado:**
- ✅ Cada elemento é anunciado com nome e role
- ✅ Estados são anunciados ("selecionado", "desabilitado")
- ✅ Inputs anunciam label e valor
- ✅ Botões anunciam ação ("Adicionar exercício")
- ✅ Snackbars são lidos automaticamente (role="alert")

**Exemplo de anúncio esperado:**
```
"Padrões de preensão disponíveis, grupo"
"Pinça Polpa-Polpa: Polegar e indicador, botão, pressionado"
"Força alvo em porcentagem, slider, 50 por cento"
"Adicionar à sequência, botão"
```

---

## **🔍 Testes Automatizados**

### **Ferramentas Recomendadas:**

#### **1. axe DevTools (Browser Extension)**
- Chrome/Edge: https://chrome.google.com/webstore (buscar "axe DevTools")
- Firefox: https://addons.mozilla.org/firefox/addon/axe-devtools/

**Como usar:**
1. Instale a extensão
2. Abra DevTools (F12) → aba **axe DevTools**
3. Clique em **"Scan ALL of my page"**

**Resultado esperado:**
- ✅ 0 erros críticos (Violations)
- ✅ Avisos apenas em imagens decorativas (aceitável)

#### **2. Lighthouse (Chrome DevTools)**
**Como usar:**
1. Abra DevTools (F12) → aba **Lighthouse**
2. Selecione **"Accessibility"**
3. Clique em **"Analyze page load"**

**Resultado esperado:**
- ✅ Score de Acessibilidade: **90+**
- ✅ Passar em:
  - Contraste de cores (WCAG AA)
  - ARIA válido
  - Navegação por teclado
  - Labels em inputs

#### **3. WAVE (Web Accessibility Evaluation Tool)**
- https://wave.webaim.org/extension/

**Como usar:**
1. Instale a extensão WAVE
2. Clique no ícone WAVE na toolbar
3. Analise os resultados

**Resultado esperado:**
- ✅ 0 erros (ícones vermelhos)
- ✅ Alertas apenas em casos aceitáveis

---

## **📊 Critérios de Aceitação (WCAG 2.1 - Nível AA)**

| Critério | Nível | Status | Evidência |
|----------|-------|--------|-----------|
| **1.4.3** - Contraste mínimo | AA | ✅ | Contraste 21:1 em modo alto contraste |
| **1.4.4** - Redimensionamento de texto | AA | ✅ | 3 tamanhos de fonte ajustáveis |
| **2.1.1** - Teclado | A | ✅ | Navegação completa por Tab/Enter |
| **2.4.1** - Skip links | A | ✅ | Link "Pular para conteúdo" |
| **2.4.7** - Foco visível | AA | ✅ | Outline 3px em todos os elementos |
| **3.2.4** - Identificação consistente | AA | ✅ | Padrões visuais uniformes |
| **4.1.2** - Name, Role, Value | A | ✅ | ARIA labels em todos os controles |
| **4.1.3** - Mensagens de status | AA | ✅ | Snackbar com role="alert" |

---

## **🐛 Problemas Conhecidos e Soluções**

### **Problema 1: Imagens sem alt text**
**Status:** ⚠️ Verificar
**Solução:**
```tsx
// Ícones decorativos - OK
<Typography aria-hidden="true">{pattern.icon}</Typography>

// Imagens informativas - PRECISA de alt
<img src="logo.png" alt="RehabSense - Reabilitação Manual" />
```

### **Problema 2: Focus trap em modais**
**Status:** ⚠️ Verificar
**Solução:** Usar `FocusTrap` do Material-UI:
```tsx
import { Dialog, FocusTrap } from '@mui/material';

<Dialog open={open}>
  <FocusTrap open>
    {/* Conteúdo do modal */}
  </FocusTrap>
</Dialog>
```

---

## **📚 Recursos Adicionais**

### **Documentação WCAG:**
- https://www.w3.org/WAI/WCAG21/quickref/
- https://www.w3.org/WAI/WCAG21/Understanding/

### **Guias de ARIA:**
- https://www.w3.org/WAI/ARIA/apg/
- https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA

### **Ferramentas de Teste:**
- NVDA: https://www.nvaccess.org/
- axe DevTools: https://www.deque.com/axe/devtools/
- WAVE: https://wave.webaim.org/

---

## **✅ Como Verificar RNF06 Completo**

Execute este checklist final:

- [ ] **Alto Contraste**: Menu de acessibilidade → toggle funciona
- [ ] **Tamanho de Fonte**: 3 opções funcionam e persistem
- [ ] **Skip Link**: Tab mostra link, Enter pula para conteúdo
- [ ] **Navegação por Teclado**: Todas as páginas navegáveis
- [ ] **Focus Indicators**: Outline visível em todos os elementos
- [ ] **ARIA Labels**: Elementos anunciam corretamente
- [ ] **Leitor de Tela**: NVDA/VoiceOver lê todos os elementos
- [ ] **Lighthouse**: Score 90+ em Acessibilidade
- [ ] **axe DevTools**: 0 violations críticas

**Se todos os itens estiverem ✅, RNF06 está 100% implementado!**

---

**Última atualização:** 2025-11-11
**Versão:** 1.0.0

/**
 * Ponto de entrada principal da aplicação RehabSense
 * 
 * Este arquivo é carregado automaticamente pelo Vite e executado no contexto "renderer".
 * Para saber mais sobre as diferenças entre os contextos "main" e "renderer" no Electron:
 * https://electronjs.org/docs/tutorial/process-model
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import './styles/accessibility.css'; // Estilos de alto contraste (WCAG 2.1)

// Log de inicialização
console.log('🚀 RehabSense - Inicializando aplicação...');

/**
 * Função principal para inicializar a aplicação
 */
function initializeApp(): void {
  const rootElement = document.getElementById('root');
  
  if (!rootElement) {
    console.error('❌ Elemento root não encontrado no DOM');
    return;
  }

  // Criar root do React 18
  const root = ReactDOM.createRoot(rootElement);
  
  // Renderizar aplicação
  root.render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );

  console.log('✅ RehabSense iniciado com sucesso!');
}

// Verificar se o DOM está carregado
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initializeApp);
} else {
  initializeApp();
}

// Error handling global
window.addEventListener('error', (event) => {
  console.error('Erro global capturado:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Promise rejeitada não tratada:', event.reason);
});
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

/**
 * CONTEXTO DE ACESSIBILIDADE (WCAG 2.1)
 *
 * Gerencia configurações de acessibilidade globais da aplicação:
 * - Alto Contraste: Modo de cores com contraste elevado (WCAG AAA)
 * - Tamanho de Fonte: Ajuste de tamanho do texto (pequeno/médio/grande)
 *
 * As configurações são persistidas no localStorage para manter preferências do usuário.
 */

export type FontSize = 'small' | 'medium' | 'large';

interface AccessibilityContextType {
  // Alto Contraste
  highContrast: boolean;
  toggleHighContrast: () => void;

  // Tamanho de Fonte
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
  getFontSizeMultiplier: () => number;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

interface AccessibilityProviderProps {
  children: ReactNode;
}

export function AccessibilityProvider({ children }: AccessibilityProviderProps) {
  // Estado de alto contraste - recupera do localStorage
  const [highContrast, setHighContrast] = useState<boolean>(() => {
    const saved = localStorage.getItem('accessibility_highContrast');
    return saved ? JSON.parse(saved) : false;
  });

  // Estado de tamanho de fonte - recupera do localStorage
  const [fontSize, setFontSizeState] = useState<FontSize>(() => {
    const saved = localStorage.getItem('accessibility_fontSize');
    return (saved as FontSize) || 'medium';
  });

  /**
   * Toggle de Alto Contraste
   * Alterna entre modo normal e alto contraste
   */
  const toggleHighContrast = () => {
    setHighContrast(prev => {
      const newValue = !prev;
      localStorage.setItem('accessibility_highContrast', JSON.stringify(newValue));
      return newValue;
    });
  };

  /**
   * Setter de Tamanho de Fonte
   * Persiste a escolha no localStorage
   */
  const setFontSize = (size: FontSize) => {
    setFontSizeState(size);
    localStorage.setItem('accessibility_fontSize', size);
  };

  /**
   * Calcula multiplicador de fonte baseado na escolha
   * - small: 0.875 (14px base → 12.25px)
   * - medium: 1.0 (14px base → 14px)
   * - large: 1.25 (14px base → 17.5px)
   */
  const getFontSizeMultiplier = (): number => {
    switch (fontSize) {
      case 'small': return 0.875;
      case 'large': return 1.25;
      default: return 1.0;
    }
  };

  /**
   * Aplicar classe de alto contraste no body
   * Permite usar CSS global para estilos de alto contraste
   */
  useEffect(() => {
    if (highContrast) {
      document.body.classList.add('high-contrast');
    } else {
      document.body.classList.remove('high-contrast');
    }
  }, [highContrast]);

  /**
   * Aplicar atributo de tamanho de fonte no html
   * Permite usar rem para escala proporcional
   */
  useEffect(() => {
    document.documentElement.setAttribute('data-font-size', fontSize);
  }, [fontSize]);

  const value = {
    highContrast,
    toggleHighContrast,
    fontSize,
    setFontSize,
    getFontSizeMultiplier,
  };

  return (
    <AccessibilityContext.Provider value={value}>
      {children}
    </AccessibilityContext.Provider>
  );
}

/**
 * Hook para usar contexto de acessibilidade
 * Lança erro se usado fora do provider
 */
export function useAccessibility() {
  const context = useContext(AccessibilityContext);
  if (context === undefined) {
    throw new Error('useAccessibility must be used within AccessibilityProvider');
  }
  return context;
}

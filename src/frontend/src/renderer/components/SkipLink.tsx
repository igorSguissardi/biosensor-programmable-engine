import { styled } from '@mui/material/styles';
import { Link } from '@mui/material';

/**
 * COMPONENTE: SkipLink (WCAG 2.1 - 2.4.1)
 *
 * Link de navegação rápida que permite usuários de teclado
 * e leitores de tela pularem para o conteúdo principal,
 * evitando navegar por todos os elementos do header/sidebar.
 *
 * COMPORTAMENTO:
 * - Invisível por padrão (position: absolute, left: -9999px)
 * - Aparece no foco (Tab): move para topo esquerdo visível
 * - Ao clicar/Enter: foca no elemento #main-content
 *
 * ACESSIBILIDADE:
 * - role="navigation" implícito via <nav>
 * - aria-label descritivo
 * - Alto contraste (branco sobre preto)
 * - z-index alto para garantir visibilidade
 */

const StyledSkipLink = styled(Link)(({ theme }) => ({
  position: 'absolute',
  left: '-9999px',
  top: '0',
  zIndex: 9999,
  padding: '12px 24px',
  backgroundColor: '#000',
  color: '#fff',
  fontFamily: 'Roboto, sans-serif',
  fontSize: '16px',
  fontWeight: 600,
  textDecoration: 'none',
  border: '3px solid #fff',
  borderRadius: '4px',

  '&:focus': {
    left: '16px',
    top: '16px',
    outline: '3px solid #4ECDC4',
    outlineOffset: '2px',
  },

  '&:hover': {
    backgroundColor: '#1A535C',
    textDecoration: 'underline',
  },

  // Alto contraste
  'body.high-contrast &': {
    backgroundColor: '#000',
    color: '#FFFF00', // Amarelo sobre preto (contraste máximo)
    border: '4px solid #FFFF00',

    '&:focus': {
      outline: '4px solid #FFFF00',
      outlineOffset: '4px',
    },
  },
}));

interface SkipLinkProps {
  targetId?: string;
  children?: React.ReactNode;
}

export default function SkipLink({
  targetId = 'main-content',
  children = 'Pular para o conteúdo principal'
}: SkipLinkProps) {
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById(targetId);
    if (target) {
      target.focus();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <StyledSkipLink
      href={`#${targetId}`}
      onClick={handleClick}
      aria-label={`Pular navegação e ir direto para ${targetId}`}
      tabIndex={0}
    >
      {children}
    </StyledSkipLink>
  );
}

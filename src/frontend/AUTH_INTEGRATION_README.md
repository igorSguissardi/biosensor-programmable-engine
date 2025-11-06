# Integração de Autenticação - Frontend

Este documento descreve como a integração de autenticação foi implementada no projeto Electron Forge.

## 📁 Estrutura de Arquivos

```
src/renderer/
├── config/
│   └── api.ts                 # Configurações da API e endpoints
├── contexts/
│   └── AuthContext.tsx        # Contexto de autenticação
├── services/
│   └── authService.ts         # Serviço de autenticação (chamadas à API)
├── hooks/
│   └── useAuth.ts             # Hook personalizado para autenticação
├── components/
│   └── PrivateRoute.tsx       # Componente para rotas protegidas
└── pages/
    ├── Login.tsx              # Página de login integrada
    └── Register.tsx           # Página de registro integrada
```

## 🔧 Configuração

### 1. Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto frontend com:

```env
VITE_API_URL=http://localhost:3000
```

### 2. Backend API

Certifique-se de que o backend esteja rodando na URL configurada (padrão: `http://localhost:3000`).

## 🚀 Como Usar

### Autenticação nas Páginas

Para usar a autenticação em qualquer página, importe o hook `useAuth`:

```tsx
import { useAuth } from '../hooks/useAuth';

function MinhaPage() {
  const { user, login, logout, isAuthenticated } = useAuth();

  // Usar as funções de autenticação
}
```

### Fazer Login

```tsx
const { login } = useAuth();

try {
  await login({
    email: 'usuario@example.com',
    password: 'senha123'
  });
  // Redirecionar para dashboard ou página desejada
} catch (error) {
  // Tratar erro
}
```

### Fazer Registro

```tsx
const { register } = useAuth();

try {
  await register({
    name: 'João Silva',
    email: 'joao@example.com',
    password: 'senha123'
  });
  // Redirecionar para dashboard ou página desejada
} catch (error) {
  // Tratar erro
}
```

### Fazer Logout

```tsx
const { logout } = useAuth();

logout(); // Remove tokens e limpa o estado do usuário
```

### Obter Dados do Usuário

```tsx
const { user, isAuthenticated } = useAuth();

if (isAuthenticated) {
  console.log('Usuário:', user.name, user.email);
}
```

## 🔐 Rotas Protegidas

Todas as rotas dentro do `DashboardLayout` estão protegidas automaticamente pelo componente `PrivateRoute`. Se o usuário não estiver autenticado, será redirecionado para a página de login.

```tsx
// App.tsx
<Route element={<PrivateRoute><DashboardLayout /></PrivateRoute>}>
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="/pacientes" element={<Pacientes />} />
  // ... outras rotas protegidas
</Route>
```

## 📡 Endpoints da API

Os seguintes endpoints estão configurados:

- **POST** `/auth/register` - Registrar novo usuário
  ```json
  {
    "name": "João Silva",
    "email": "joao.silva@example.com",
    "password": "SenhaForte123!"
  }
  ```

- **POST** `/auth/login` - Fazer login
  ```json
  {
    "email": "joao.silva@example.com",
    "password": "SenhaForte123!"
  }
  ```

- **POST** `/auth/refresh` - Renovar token de acesso
  ```json
  {
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```

- **GET** `/auth/me` - Obter dados do usuário autenticado
  - Header: `Authorization: Bearer {accessToken}`

## 🔄 Gerenciamento de Tokens

Os tokens são gerenciados automaticamente pelo `authService`:

- **Access Token**: Usado para autenticar requisições à API
- **Refresh Token**: Usado para renovar o access token quando expirar

Os tokens são armazenados no `localStorage` e carregados automaticamente ao iniciar a aplicação.

### Renovação Automática

Quando uma requisição retorna erro 401 (não autorizado), o serviço tenta renovar o token automaticamente usando o refresh token.

## 🛠️ Adicionar Novos Endpoints

Para adicionar novos endpoints protegidos:

1. Importe o `authService` no seu serviço/componente:

```tsx
import { authService } from '../services/authService';
```

2. Use o token nas requisições:

```tsx
const token = authService.getAccessToken();

const response = await fetch('http://localhost:3000/api/endpoint', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
});
```

3. Ou adicione os endpoints em `src/renderer/config/api.ts`:

```tsx
export const API_ENDPOINTS = {
  AUTH: { ... },
  PATIENTS: {
    LIST: '/patients',
    CREATE: '/patients',
    GET: (id: string) => `/patients/${id}`,
    // ...
  },
};
```

## ⚠️ Observações Importantes

1. Sempre verifique se o usuário está autenticado antes de fazer requisições protegidas
2. O `AuthProvider` deve envolver toda a aplicação em `App.tsx`
3. Use o hook `useAuth` apenas dentro de componentes que estão dentro do `AuthProvider`
4. Os tokens são armazenados no `localStorage`, portanto, persistem entre sessões
5. Ao fazer logout, os tokens são removidos automaticamente

## 🐛 Troubleshooting

### Erro "useAuth deve ser usado dentro de um AuthProvider"
- Certifique-se de que o componente está dentro do `AuthProvider` em `App.tsx`

### Erro de CORS
- Verifique se o backend está configurado para aceitar requisições do frontend
- Configure os headers CORS no backend

### Token expirado
- O sistema tenta renovar automaticamente usando o refresh token
- Se o refresh token também expirou, o usuário será deslogado

### API não está respondendo
- Verifique se o backend está rodando na URL configurada
- Verifique o arquivo `.env` e a variável `VITE_API_URL`

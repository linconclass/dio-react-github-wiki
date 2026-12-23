# GitHub Repo Wiki — Desafio DIO (React + TypeScript + Tailwind CSS)

Aplicação web completa de **Wiki de Repositórios do GitHub**, desenvolvida com **React**, **TypeScript**, **Vite** e **Tailwind CSS** para o desafio prático **"Criando Uma Wiki de Repositórios do GitHub Com React"** da DIO.

Referência oficial do laboratório: [digitalinnovationone/trilha-react-desafio-2](https://github.com/digitalinnovationone/trilha-react-desafio-2)

---

## Funcionalidades

- **Busca flexível na API REST pública do GitHub** (`https://api.github.com/repos/{owner}/{repo}`):
  - Aceita slugs no formato `owner/repo` (ex.: `facebook/react`).
  - Aceita URLs completas do GitHub (ex.: `https://github.com/digitalinnovationone/trilha-react-desafio-2` ou com sufixo `.git`).
- **Prevenção de duplicatas com feedback visual**:
  - Verifica se o repositório já está salvo antes de consumir a cota da API (e também valida pelo `id` numérico após a resposta, cobrindo repositórios renomeados).
  - Exibe aviso dedicado, rola até o card existente e aplica destaque visual temporário.
- **Tratamento completo de erros**:
  - Validação de campo vazio e formato/domínio inválido.
  - Mensagens claras para `404` (repositório não encontrado ou privado), `403`/`429` (rate limit da API pública com horário previsto de renovação quando disponível) e falhas de rede.
- **Gestão da coleção salva**:
  - Persistência segura em `localStorage` com validação de integridade dos dados armazenados.
  - Remoção individual de repositórios e limpeza total da wiki com confirmação em duas etapas (sem `window.confirm`).
  - Filtro local por nome, descrição ou linguagem e ordenação por recentes, stars, forks ou nome.
- **Atalhos rápidos**:
  - Sugestões clicáveis (`linconclass/dio-react-calculadora`, `digitalinnovationone/trilha-react-desafio-2`, `facebook/react`, `vitejs/vite`, `tailwindlabs/tailwindcss`, `microsoft/TypeScript`).
- **Acessibilidade e UX**:
  - Tema escuro responsivo, métricas alinhadas com `tabular-nums`, `aria-label`, `aria-live="polite"`, `role="alert"`, foco visível (`focus-visible`) e respeito a `prefers-reduced-motion`.

---

## Estrutura de arquivos

```text
.
├── index.html
├── metadata.json
├── package.json
├── README.md
├── tsconfig.json
├── vite.config.ts
└── src
    ├── App.tsx
    ├── index.css
    ├── main.tsx
    ├── components
    │   ├── EmptyState.tsx
    │   ├── ErrorBanner.tsx
    │   ├── RepositoryCard.tsx
    │   ├── RepositoryList.tsx
    │   ├── SearchBar.tsx
    │   └── SuggestedRepos.tsx
    ├── hooks
    │   └── useWikiRepositories.ts
    ├── services
    │   └── githubService.ts
    └── types
        └── repository.ts
```

---

## Como executar localmente

### Pré-requisitos

- **Node.js** 18+ (recomendado 20 LTS)
- **npm** 9+

### Passos

1. Instale as dependências:

```bash
npm install
```

2. Inicie o servidor de desenvolvimento:

```bash
npm run dev
```

3. Verifique a tipagem TypeScript (lint):

```bash
npm run lint
```

4. Gere o build de produção:

```bash
npm run build
```

---

## Comandos Git úteis para publicar no seu GitHub

```bash
# Inicializar repositório (se necessário)
git init

# Verificar arquivos alterados
git status

# Adicionar todos os arquivos ao stage
git add .

# Criar commit inicial
git commit -m "feat: criar wiki de repositorios do GitHub com React, TypeScript e Tailwind CSS"

# Vincular ao repositório remoto no GitHub
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/github-repo-wiki.git

# Enviar para o GitHub
git push -u origin main
```

---

## Referência do desafio

- Laboratório DIO: [https://github.com/digitalinnovationone/trilha-react-desafio-2](https://github.com/digitalinnovationone/trilha-react-desafio-2)
- Documentação da API REST do GitHub: [https://docs.github.com/en/rest/repos/repos](https://docs.github.com/en/rest/repos/repos)

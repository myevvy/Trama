# Guia de Contribuição

Este documento define os padrões de desenvolvimento e colaboração utilizados pela equipe neste repositório.

## Fluxo de Trabalho (Git Flow Simplificado)

1. **Nunca faça push direto na `main`.** Toda alteração deve entrar por meio de um Pull Request (PR).
2. Crie uma branch a partir da `main` atualizada seguindo o padrão de nomenclatura:
   - `feat/descricao-curta` — novas funcionalidades (ex.: `feat/login-jwt`)
   - `fix/descricao-curta` — correções de bugs (ex.: `fix/erro-cors-api`)
   - `docs/descricao-curta` — documentação (ex.: `docs/atualiza-readme`)
   - `refactor/descricao-curta` — melhorias de código sem alterar comportamento
   - `chore/descricao-curta` — configurações, dependências ou CI/CD

## Padrão de Commits (Conventional Commits)

Escreva mensagens claras e objetivas usando prefixos padronizados:

- `feat:` nova funcionalidade
- `fix:` correção de bug
- `docs:` alterações na documentação
- `style:` formatação, espaços ou ponto e vírgula (sem alteração de lógica)
- `refactor:` refatoração de código
- `test:` criação ou ajuste de testes
- `chore:` atualização de dependências, workflows ou configurações

**Exemplos:**
- `feat: adiciona endpoint de cadastro de usuários`
- `fix: corrige validação de formulário no frontend`

## Abrindo um Pull Request

Antes de abrir o PR para a `main`:
1. Verifique se o código compila e passa no lint localmente (`npm run build` / `npm run lint`).
2. Certifique-se de que nenhum arquivo `.env` ou segredo está incluído no commit.
3. Preencha o template de Pull Request descrevendo o que foi feito e como testar.
4. Aguarde a aprovação dos workflows automáticos (`CI` e `Security Audit`) e de pelo menos 1 membro da equipe antes de realizar o merge.

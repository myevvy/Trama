# Política de Segurança

## Boas Práticas Obrigatórias no Projeto

- **Segredos e Credenciais:** nunca versione arquivos `.env`, chaves de API, strings de conexão de banco de dados ou tokens de acesso. Utilize apenas os arquivos `.env.example` como referência e configure os valores reais nos *Secrets* do GitHub/Azure ou no `.env` local.
- **Dependências:** Pull Requests que alteram `package.json` ou `package-lock.json` passam automaticamente pela verificação do `npm audit` via GitHub Actions. Vulnerabilidades de nível **high** ou **critical** devem ser corrigidas antes do merge.

## Reportando uma Vulnerabilidade

Caso identifique uma falha de segurança neste projeto:

1. **Não abra uma Issue pública** descrevendo a vulnerabilidade.
2. Comunique diretamente os responsáveis técnicos do repositório ou utilize a aba **Security > Advisories > Report a vulnerability** no GitHub (caso habilitada).
3. Inclua na mensagem:
   - Descrição clara do problema e possível impacto;
   - Passos para reproduzir a falha;
   - Sugestão de correção (se houver).

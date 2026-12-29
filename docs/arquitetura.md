# Arquitetura

O Trama é uma aplicação React, TypeScript e Vite publicada como conteúdo estático no Azure Static Web Apps Free. Não há banco de dados. A API gerenciada do Static Web Apps consulta o ViaCEP; o navegador consulta o Nominatim para obter as coordenadas. O CEP é enviado à API do Trama durante a solicitação, mas não é armazenado.

## Estrutura

- `frontend/src/data/categories.ts`: lista única de categorias e rótulos usados na busca e no quiz.
- `frontend/src/data/oficinas.json`: catálogo de oficinas publicado.
- `frontend/src/data/atelies.csv`: arquivo de origem recebido.
- `frontend/src/data/quiz.json`: cinco perguntas, quatro opções por pergunta, pesos, textos de resultado e prioridade de desempate.
- `frontend/src/lib/`: validação e consulta de CEP, cálculo Haversine, filtragem/ordenação e pontuação do quiz.
- `frontend/src/components/WorkshopMap.tsx`: mapa oficial do OpenStreetMap incorporado sob demanda ao abrir um cartão.
- `api/src/functions/cep.js`: função HTTP `/api/cep` do Azure Static Web Apps; consulta o ViaCEP sem persistir o CEP.
- `frontend/public/staticwebapp.config.json`: configura o runtime Node.js 22 da API gerenciada.
- `frontend/scripts/geocode-workshops.mjs`: geocodifica oficinas que ainda não têm coordenadas, usando Nominatim.
- `frontend/scripts/validate-data.mjs`: valida o catálogo, CEPs, coordenadas e caminhos possíveis do quiz.
- `.github/workflows/deploy.yml`: geocodifica, valida, testa, compila e publica no Azure Static Web Apps.

## Geocodificação do catálogo

Ao adicionar uma oficina, omita `lat` e `lng` ou deixe ambos como `null` em `oficinas.json`. O workflow de publicação executa `npm run geocode:workshops`, que:

1. seleciona oficinas sem coordenadas;
2. consulta o Nominatim do OpenStreetMap em uma chamada por vez, respeitando o intervalo mínimo de 1,1 segundo;
3. grava longitude e latitude no JSON; e
4. cria um commit com as coordenadas no branch `main` antes de validar e publicar.

Não são feitas chamadas durante a navegação do site nem para oficinas que já têm coordenadas. Resultado ausente, baixa confiança, coordenadas inválidas ou erros da API interrompem o deploy; corrija o endereço e tente novamente. Revise visualmente os novos pontos após a publicação. As coordenadas já existentes são preservadas.

Para executar localmente, rode:

```sh
cd frontend
npm run geocode:workshops
npm run validate:data
```

O script identifica a aplicação no header `User-Agent`, não envia uma chave e grava os resultados no catálogo para não repetir as consultas. O serviço público Nominatim não tem SLA; siga a [política de uso](https://operations.osmfoundation.org/policies/nominatim/), que limita o uso e pode mudar. Não use o script para geocodificação em massa.

## Publicação no Azure Static Web Apps Free

1. No Portal Azure, crie um recurso **Static Web App** e selecione o plano **Free**. Não crie recursos adicionais pagos; a conta Azure for Students pode ter créditos, mas recursos pagos podem consumi-los.
2. No repositório GitHub, abra **Settings → Secrets and variables → Actions → New repository secret** e crie `AZURE_STATIC_WEB_APPS_API_TOKEN` com o token de implantação disponível no recurso Static Web App.
3. Faça merge ou push em `main`. O workflow `.github/workflows/deploy.yml` publica `frontend/dist` e a função `/api/cep`. O deploy exige o segredo acima.
4. O plano Free inclui hospedagem e APIs gerenciadas, com limites de uso. A cota publicada inclui 100 GB de banda por mês e 250 MB por ambiente; se a cota de hospedagem for excedida, o site gratuito deixa de ser servido, sem cobrança de excedente. Confira as [cotas atuais](https://learn.microsoft.com/en-us/azure/static-web-apps/quotas) antes de publicar.

A API gerenciada executa Azure Functions no plano Consumption. A franquia gratuita publicada é de até 1 milhão de execuções e 400.000 GB-s por mês, compartilhada com as outras Functions da assinatura; o excedente pode gerar cobrança ou consumir créditos Azure. Cada consulta ao CEP chama a função uma vez. O endpoint é público, então tráfego automatizado pode elevar o uso; acompanhe o consumo. Não é possível garantir custo zero em qualquer cenário da conta: selecione explicitamente o plano Free e não adicione outros serviços nem mude para Standard. A execução do workflow também está sujeita às cotas do GitHub Actions.

O mapa é incorporado pela página oficial `https://www.openstreetmap.org/export/embed.html` somente quando a pessoa abre um cartão; o navegador carrega os tiles dentro do contexto do OpenStreetMap, em vez de a Trama solicitá-los diretamente. O embed recebe somente as coordenadas públicas do ateliê, não o CEP informado. A disponibilidade continua dependente do OpenStreetMap; consulte a [política de uso dos tiles](https://operations.osmfoundation.org/policies/tiles/) e a [política do Nominatim](https://operations.osmfoundation.org/policies/nominatim/). As coordenadas persistidas no JSON servem como cache e evitam consultas repetidas.

## Busca e privacidade

As oficinas são filtradas, ordenadas e exibidas no navegador. Somente quando a pessoa solicita o cálculo, o navegador envia o CEP à função `/api/cep` para consulta ao ViaCEP e usa a resposta para consultar o Nominatim; o CEP e a localização ficam apenas no estado temporário da página e não são gravados pela Trama. A resposta da API não é armazenada em cache. Se a geocodificação falhar, a lista continua disponível sem distâncias.

Distâncias são aproximadas em linha reta (Haversine). Os mapas usam o embed oficial do OpenStreetMap.

O link "Rota no Google Maps" abre uma URL externa de direções quando a pessoa clica. Se ela informou um CEP, suas coordenadas são enviadas como origem; o destino usa as coordenadas da oficina ou o endereço cadastrado. O Trama não chama uma API de rotas nem carrega o Google Maps dentro da página.

## Catálogo e publicação

O catálogo usa os campos definidos em `frontend/src/types.ts`. Oficinas encerradas devem ter `ativo: false`. Execute `npm run validate:data` antes de publicar. Cadastre somente locais reais revisados.

## Desenvolvimento

```sh
cd frontend
npm ci
npm run dev
npm run typecheck
npm test
npm run geocode:workshops
npm run validate:data
npm run build
```

Para testar a API localmente, rode `npm ci --prefix api` e `npm --prefix api test`. Para executar frontend e API integrados localmente, use o [Azure Static Web Apps CLI](https://learn.microsoft.com/en-us/azure/static-web-apps/local-development); o Vite sozinho não fornece a rota `/api/cep`.

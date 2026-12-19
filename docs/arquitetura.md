# Arquitetura

O Trama é uma aplicação estática construída com React, TypeScript e Vite, publicada no Azure Static Web Apps. O catálogo de oficinas fica em `frontend/src/data/oficinas.json`; não há banco de dados nem API de aplicação. Ao solicitar distância, o navegador consulta ViaCEP e Nominatim; o Trama não armazena o CEP.

## Estrutura

- `frontend/src/data/categories.ts`: lista única de categorias e rótulos usados na busca e no quiz.
- `frontend/src/data/oficinas.json`: catálogo publicado, atualmente com 17 oficinas.
- `frontend/src/data/atelies.csv`: arquivo de origem recebido.
- `frontend/src/data/quiz.json`: cinco perguntas, quatro opções por pergunta, pesos, textos de resultado e prioridade de desempate.
- `frontend/src/lib/`: validação e consulta de CEP, cálculo Haversine, filtragem/ordenação e pontuação do quiz.
- `frontend/src/components/WorkshopMap.tsx`: mapa Leaflet carregado sob demanda ao abrir um cartão.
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

## Azure e GitHub

1. No portal Azure, crie um recurso **Static Web App** no plano **Free**, escolhendo uma região disponível e o branch `main`. Não crie uma conta Azure Maps: a geocodificação usa o serviço público Nominatim sem chave.
2. Escolha uma implantação externa/customizada para usar o workflow versionado neste repositório, em vez de gerar outro workflow.
3. No recurso Static Web App, obtenha o **Deployment token**.
4. No GitHub, abra **Settings → Secrets and variables → Actions** e crie o secret `AZURE_STATIC_WEB_APPS_API_TOKEN` com esse token.
5. Em **Settings → Actions → General → Workflow permissions**, permita acesso de leitura e gravação ao conteúdo do repositório. O workflow precisa gravar no catálogo as coordenadas calculadas. Regras de proteção do branch `main` também precisam permitir esse push automatizado.
6. Faça push em `main`. O workflow `.github/workflows/deploy.yml` geocodifica registros pendentes, salva as coordenadas e faz deploy. A aplicação compilada fica em `frontend/dist`.

O mapa e a geocodificação usam serviços do OpenStreetMap, com atribuição no mapa. Consulte e respeite a [política de uso do Nominatim](https://operations.osmfoundation.org/policies/nominatim/). As coordenadas persistidas no JSON servem como cache e evitam consultas repetidas.

O plano Free do Static Web Apps custa $0 e tem cotas; se forem excedidas, o site pode deixar de ser servido, em vez de migrar automaticamente para um plano pago. Confira as [cotas do Azure Static Web Apps](https://learn.microsoft.com/en-us/azure/static-web-apps/quotas). O GitHub Actions também pode ter limites de minutos conforme o tipo de repositório e plano.

## Busca e privacidade

As oficinas são filtradas, ordenadas e exibidas no navegador. O CEP digitado não é persistido nem enviado a um servidor Trama. Somente quando a pessoa solicita o cálculo, o navegador consulta ViaCEP e Nominatim para obter as coordenadas do CEP, respeitando o intervalo mínimo do Nominatim; o CEP e a localização ficam apenas no estado temporário da página. Se a geocodificação falhar, a lista continua disponível sem distâncias.

Distâncias são aproximadas em linha reta (Haversine). Os mapas usam tiles do OpenStreetMap e exibem a atribuição exigida pelo provedor.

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

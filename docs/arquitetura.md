# Arquitetura

O Trama é uma aplicação estática construída com React, TypeScript e Vite. Não há servidor próprio, banco de dados, autenticação ou analytics. Quando a pessoa solicita o cálculo de distância, o CEP é enviado pelo navegador às APIs ViaCEP e Nominatim; a Trama não o armazena.

## Estrutura

- `frontend/src/data/categories.ts`: lista única de categorias e rótulos usados na busca e no quiz.
- `frontend/src/data/oficinas.json`: catálogo publicado, atualmente com 17 oficinas.
- `frontend/src/data/atelies.csv`: arquivo de origem recebido; o site lê os registros de `oficinas.json`.
- `frontend/src/data/quiz.json`: cinco perguntas, quatro opções por pergunta, pesos, textos de resultado e prioridade de desempate.
- `frontend/src/lib/`: validação e consulta de CEP, cálculo Haversine, filtragem/ordenação e pontuação do quiz.
- `frontend/src/components/WorkshopMap.tsx`: mapa Leaflet carregado sob demanda ao abrir um cartão.
- `frontend/scripts/validate-data.mjs`: valida o catálogo, CEPs, coordenadas e caminhos possíveis do quiz.

## Busca e privacidade

As oficinas são filtradas, ordenadas e exibidas no navegador. O CEP digitado não é persistido nem enviado a um servidor Trama. Somente quando a pessoa solicita o cálculo, o navegador consulta ViaCEP e Nominatim para obter as coordenadas do CEP, respeitando o intervalo mínimo do Nominatim; o CEP e a localização ficam apenas no estado temporário da página. Se a geocodificação falhar, a lista continua disponível sem distâncias.

As coordenadas das oficinas são dados editoriais e devem ser conferidas antes de publicar; o site não geocodifica cada oficina a cada visita. Distâncias são aproximadas em linha reta (Haversine). Os mapas usam tiles do OpenStreetMap e exibem a atribuição exigida pelo provedor.

## Catálogo e publicação

O catálogo contém 17 registros importados de `frontend/src/data/atelies.csv`, usando os campos definidos em `frontend/src/types.ts`. O arquivo recebido não inclui coordenadas: latitude e longitude estão como `null`, então os cartões não exibem distância e o mapa fica indisponível até que esses dados sejam conferidos e adicionados. Execute `npm run validate:data` antes de publicar. Oficinas encerradas devem ter `ativo: false`.

O build estático é publicado no GitHub Pages pelo workflow `.github/workflows/deploy.yml` após push na branch `main`. O workflow requer que GitHub Pages esteja configurado para implantação via GitHub Actions nas configurações do repositório. O catálogo não inclui oficinas de demonstração: cadastre somente locais reais revisados.

## Desenvolvimento

```sh
cd frontend
npm install
npm run dev
npm run typecheck
npm test
npm run validate:data
npm run build
```

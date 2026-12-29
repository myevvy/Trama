# Trama

Site responsivo para encontrar oficinas de artesanato em São Paulo, conhecer o trabalho artesanal e descobrir uma sugestão de atividade por meio de um quiz.

Site publicado: [orange-island-04a398110.3.azurestaticapps.net](https://orange-island-04a398110.3.azurestaticapps.net/)

## Funcionalidades

- Busca de oficinas por categoria, CEP e nome, com ordenação por distância aproximada.
- Mapas OpenStreetMap carregados somente quando solicitados.
- Quiz acessível de cinco perguntas, com pontuação e textos editáveis em JSON.
- Opções de acessibilidade para ampliar o texto, ativar alto contraste, usar modo leitura, reduzir movimentos, pausar o carrossel e ativar o VLibras sob demanda.
- Seções informativas e navegação responsiva.
- Aplicação React + Vite, sem banco de dados. No Azure Static Web Apps Free, uma Azure Function consulta ViaCEP e o navegador consulta Nominatim para obter as coordenadas; o Trama não armazena o CEP.

## Executar localmente

```sh
cd frontend
npm ci
npm run dev
```

Verificações: `npm run typecheck`, `npm test`, `npm run validate:data` e `npm run build`.

O catálogo em `frontend/src/data/oficinas.json` contém oficinas importadas de `frontend/src/data/atelies.csv` e cadastradas no site. Ao adicionar uma oficina sem `lat` e `lng` (ou com ambos como `null`), o workflow de publicação consulta o Nominatim, salva as coordenadas no catálogo e publica o site no Azure Static Web Apps. Veja [docs/arquitetura.md](docs/arquitetura.md) para criar o recurso Azure Free e configurar o segredo de deploy e [docs/Requisitos/requisitos_site_oficinas_artesanato.pdf](docs/Requisitos/requisitos_site_oficinas_artesanato.pdf) para os requisitos.

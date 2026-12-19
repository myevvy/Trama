# Trama

Site responsivo para encontrar oficinas de artesanato em São Paulo, conhecer o trabalho artesanal e descobrir uma sugestão de atividade por meio de um quiz.

## Funcionalidades

- Busca de oficinas por categoria, CEP e nome, com ordenação por distância aproximada.
- Mapas OpenStreetMap carregados somente quando solicitados.
- Quiz acessível de cinco perguntas, com pontuação e textos editáveis em JSON.
- Seções informativas e navegação responsiva.
- Aplicação estática: não exige servidor, banco de dados ou cadastro. Ao pedir distâncias, o navegador consulta ViaCEP e Nominatim; o Trama não armazena o CEP.

## Executar localmente

```sh
cd frontend
npm ci
npm run dev
```

Verificações: `npm run typecheck`, `npm test`, `npm run validate:data` e `npm run build`.

O catálogo em `frontend/src/data/oficinas.json` contém 17 oficinas importadas de `frontend/src/data/atelies.csv`. As coordenadas não vieram no arquivo; adicione coordenadas verificadas para habilitar distância e mapa nos cartões. Veja [docs/arquitetura.md](docs/arquitetura.md) para detalhes e [docs/Requisitos/requisitos_site_oficinas_artesanato.pdf](docs/Requisitos/requisitos_site_oficinas_artesanato.pdf) para os requisitos.

# Trama — frontend

Aplicação estática React + TypeScript + Vite. Requer Node.js 22 ou superior.

```sh
npm ci
npm run dev
npm run typecheck
npm test
npm run validate:data
npm run build
```

Edite as categorias em `src/data/categories.ts`, o catálogo em `src/data/oficinas.json` e o conteúdo/pontuação do quiz em `src/data/quiz.json`. O catálogo começa vazio: publique somente oficinas ativas com endereço, CEP da capital e dados conferidos. Coordenadas ausentes mantêm a oficina na lista, mas desativam distância e mapa. `npm run validate:data` verifica o catálogo e garante que todas as categorias possam ser alcançadas pelo quiz.

O CEP da pessoa visitante é enviado a ViaCEP e Nominatim somente após sua solicitação e não é armazenado pelo Trama. Mapas OpenStreetMap são carregados apenas ao abrir um cartão. Consulte `../docs/arquitetura.md` antes de publicar dados de oficinas.

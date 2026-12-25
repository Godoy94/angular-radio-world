# Rádio Global

Aplicação web em **Angular 22.3.4** para descobrir, filtrar e ouvir estações de rádio ao vivo do mundo inteiro, consumindo dados em tempo real da **Radio Browser API** (pública e sem necessidade de chave).

![Captura de tela do Rádio Global](docs/screenshot.png)

## Funcionalidades

- **Seletor de países**: Brasil (padrão), EUA, Reino Unido, Portugal, Japão, Argentina e modo global.
- **Filtros por gênero**: chips rápidos para *MPB*, *Rock*, *Jazz*, *Lo-Fi*, *Pop* e *Notícias*.
- **Busca por nome**: pesquise emissoras específicas combinadas com país e gênero.
- **Reprodutor HTML5 ao vivo**: barra persistente com reprodução/pausa, controle de volume, mudo, indicador de status do stream e informações da emissora.
- **Estações favoritas**: salve e gerencie suas rádios preferidas com persistência em `localStorage`.
- **Estados completos de interface**: carregamento em skeleton, tratamento de erro com botão de nova tentativa e estado vazio com limpeza rápida de filtros.

## API pública consumida

- **Radio Browser API** — `https://de1.api.radio-browser.info/json/stations/search` (gratuita, aberta e sem chave de API).

## Stack técnica

- **Angular 22.3.4** (componentes standalone, Signals, `@if`/`@for`, `HttpClient`)
- **TypeScript 6** (modo estrito)
- **Vitest + jsdom** (`@angular/build:unit-test`) com `provideHttpClientTesting()`
- **ESLint + angular-eslint**
- **GitHub Actions** (CI em Node 22)

## Estrutura de pastas

```text
src/
├── app/
│   ├── components/
│   │   ├── player-bar/       # Barra de reprodução HTML5 Audio ao vivo
│   │   └── station-card/     # Cartão de emissora com tags, bitrate e favorito
│   ├── models/               # Tipagens e constantes de países e gêneros
│   ├── services/             # RadioApiService e FavoritesService (localStorage)
│   ├── app.ts                # Componente raiz com Signals e filtros
│   ├── app.html              # Template acessível em pt-BR
│   └── app.scss              # Estilização responsiva
├── styles.scss
└── main.ts
```

## Como executar localmente

```bash
# Instalar dependências
npm install

# Servidor de desenvolvimento
npm start

# Lint
npm run lint

# Testes unitários e de componente (Vitest)
npm test

# Build de produção
npm run build
```

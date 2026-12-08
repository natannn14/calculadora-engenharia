# CalculaEng: frontend

Site em React, TypeScript e Vite. O que o projeto faz e como rodar a API estão no [README da raiz](../README.md).

```bash
npm ci
npm run dev      # http://localhost:5173, com a API em http://localhost:8080
npm run lint
npm test
npm run build
```

Para usar outra API, copie `.env.example` para `.env` e ajuste `VITE_API_URL`. Deploy em [README-DEPLOY.md](README-DEPLOY.md).

## Onde fica cada coisa

| Caminho em `src/` | O que tem |
|---|---|
| `components/` | um formulário por calculadora e a tela de resultado |
| `components/viga/` | desenho da viga e dos diagramas |
| `components/ui/`, `components/layout/` | campos, botões e cabeçalho |
| `features/` | tela inicial e biblioteca de fórmulas |
| `api.ts` | chamada à API, prazos e mensagens de erro |
| `numero.ts` | leitura dos números digitados (vírgula ou ponto) |
| `knowledge/`, `repository/` | fórmulas, constantes e materiais em JSON |
| `index.css` | cores, fontes e estilos |

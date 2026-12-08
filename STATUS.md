# Status do projeto

O que existe hoje. A visão geral e as instruções estão no [README](README.md).

## Calculadoras

| Tela | Rota do site | Rota da API |
|---|---|---|
| Viga bi-apoiada | `/engenharia/vigas` | `POST /api/templates/beam` |
| Básica | `/matematica/basico` | `POST /api/basico/calcular` |
| Científica | `/matematica/cientifico` | `POST /api/cientifico/calcular` |
| Álgebra | `/matematica/algebra` | `POST /api/symbolic` |
| Cálculo | `/matematica/calculo` | `POST /api/symbolic` |
| Matrizes e vetores | `/matematica/matrizes` | `POST /api/matrizes/calcular` |
| Números complexos | `/matematica/complexos` | `POST /api/complexos` |
| Estatística | `/matematica/estatistica` | `POST /api/estatistica/calcular` |

A biblioteca de fórmulas (`/biblioteca`) tem 20 fórmulas em JSON. Há também arquivos de constantes e de materiais, ainda sem tela própria.

## Pendências

- Os formatos de resposta e de erro mudam de uma rota para outra.
- A API não tem autenticação nem documentação OpenAPI. O limite de pedidos vale só no perfil `prod`, fica na memória e não impede um ataque vindo de muitos endereços.
- A API ainda não está publicada: o site na Vercel só calcula depois disso (ver `frontend/README-DEPLOY.md`).
- Fora da viga, os resultados usam ponto decimal.

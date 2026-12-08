# CalculaEng

Calculadoras de engenharia e matemática no navegador. Quem estuda engenharia precisa conferir contas de tipos bem diferentes (uma viga, uma matriz, uma derivada), e o CalculaEng reúne essas contas em um só lugar.

**[Como rodar](#como-rodar)** | [Ver código](#ver-código)

![Tela de cálculo de viga: desenho da viga, resultado, forças nos apoios e passo a passo](docs/viga.png)

## O que dá para fazer

1. **Calcular uma viga** apoiada nas duas pontas com carga distribuída: forças nos apoios, esforço cortante máximo, momento fletor máximo e o passo a passo.
2. **Resolver contas de matemática**: derivadas, integrais, equações, matrizes, números complexos, trigonometria e estatística.
3. **Consultar uma biblioteca de fórmulas** com variáveis, hipóteses, limitações e erros comuns.

![Tela inicial com o botão "Calcular uma viga" e a lista das outras calculadoras](docs/home.png)

## Como funciona

```text
Navegador (React)  --  JSON  -->  API (Spring Boot)
                                     |-- Symja: álgebra, cálculo e matrizes
                                     |-- Commons Math: estatística
```

| Parte | Tecnologias |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, React Router, PWA (`vite-plugin-pwa`) |
| Backend | Java 21, Spring Boot 3.2, Symja, Apache Commons Math |
| Testes | JUnit e MockMvc no backend, Vitest e Testing Library no frontend |
| Entrega | GitHub Actions, Dockerfile para a API |

O backend não usa banco de dados. A biblioteca de fórmulas é um conjunto de arquivos JSON dentro do frontend.

### Rotas da API

| Rota | Para quê |
|---|---|
| `GET /api/health` | verificar se a API está no ar |
| `POST /api/basico/calcular` | operações básicas |
| `POST /api/cientifico/calcular` | trigonometria e logaritmos |
| `POST /api/symbolic` | álgebra e cálculo |
| `POST /api/matrizes/calcular` | matrizes e vetores |
| `POST /api/complexos` | números complexos |
| `POST /api/estatistica/calcular` | estatística e probabilidade |
| `POST /api/templates/beam` | viga bi-apoiada |

Exemplo, com a API rodando:

```bash
curl -X POST http://localhost:8080/api/templates/beam \
  -H 'Content-Type: application/json' \
  -d '{"span":{"value":6,"unit":"m"},"load":{"value":10,"unit":"kN/m"}}'
```

## Como rodar

Você precisa de **JDK 21** e **Node.js 22**. O Maven não precisa estar instalado: o projeto usa o Maven Wrapper (`mvnw`). Com JDK 25 a compilação falha, porque a versão do Lombok usada aqui não funciona nele.

Terminal 1, a API em `http://localhost:8080`:

```bash
cd backend
./mvnw spring-boot:run        # no Windows: mvnw.cmd spring-boot:run
```

Terminal 2, o site em `http://localhost:5173`:

```bash
cd frontend
npm ci
npm run dev
```

O site procura a API em `http://localhost:8080`. Para usar outro endereço, copie `frontend/.env.example` para `frontend/.env` e ajuste `VITE_API_URL`.

Só a API, com Docker:

```bash
docker build -t calculaeng-api .
docker run --rm -p 8080:8080 calculaeng-api
```

## Testes

```bash
cd backend && ./mvnw test
cd frontend && npm run lint && npm test && npm run build
```

O GitHub Actions roda esses comandos a cada push e pull request ([`ci.yml`](.github/workflows/ci.yml)). O build da imagem Docker não executa os testes.

## Deploy

- **API:** use o `Dockerfile` da raiz. Defina `SPRING_PROFILES_ACTIVE=prod` e `CORS_ALLOWED_ORIGINS` com o endereço do site. Sem o perfil `prod`, a variável `CORS_ALLOWED_ORIGINS` é ignorada e o navegador bloqueia as chamadas.
- **Site:** veja [`frontend/README-DEPLOY.md`](frontend/README-DEPLOY.md).

## Limitações conhecidas

- O tratamento de erros inesperados na API ainda precisa ser corrigido: alguns pedidos inválidos voltam com o código HTTP errado e com detalhes internos na mensagem. Os testes que descrevem o comportamento esperado estão desativados em [`GlobalExceptionHandlerTest`](backend/src/test/java/br/calculaeng/backend/controller/GlobalExceptionHandlerTest.java).
- A viga calculada é só a bi-apoiada com carga uniformemente distribuída, sem diagrama de esforços.
- As expressões de álgebra e cálculo seguem a sintaxe do Symja, e os resultados saem nessa notação (por exemplo, `{{x->6,y->4}}`).
- A biblioteca mostra as equações como texto LaTeX, sem formatação.
- A API não tem autenticação nem limite de requisições.

## Ver código

| Onde | O que tem |
|---|---|
| [`backend/src/main/java/br/calculaeng/backend/service`](backend/src/main/java/br/calculaeng/backend/service) | os cálculos (a estatística está em [`services`](backend/src/main/java/br/calculaeng/backend/services)) |
| [`backend/src/main/java/br/calculaeng/backend/controller`](backend/src/main/java/br/calculaeng/backend/controller) | as rotas da API |
| [`backend/src/test`](backend/src/test) | testes do backend |
| [`frontend/src/components`](frontend/src/components) | formulários e tela de resultado |
| [`legacy-swing`](legacy-swing) | a primeira versão, uma calculadora desktop em Java Swing |

## Contato

[LinkedIn](https://www.linkedin.com/in/nataborgess/)

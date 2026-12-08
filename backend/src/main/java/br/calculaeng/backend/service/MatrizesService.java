package br.calculaeng.backend.service;

import org.matheclipse.core.eval.ExprEvaluator;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MatrizesService {

    /** O mesmo limite da tela; matrizes muito grandes prenderiam o servidor. */
    private static final int TAMANHO_MAXIMO = 10;

    private static void exigir(boolean condicao, String mensagem) {
        if (!condicao) throw new IllegalArgumentException(mensagem);
    }

    private static void validarVetor(List<Double> v, String nome) {
        exigir(v != null && !v.isEmpty(), nome + " não foi informado");
        exigir(v.size() <= TAMANHO_MAXIMO, "O limite é de 10 posições");
        exigir(v.stream().allMatch(x -> x != null && Double.isFinite(x)), nome + " tem valores vazios ou inválidos");
    }

    private static void validarMatriz(List<List<Double>> m, String nome) {
        exigir(m != null && !m.isEmpty(), nome + " não foi informada");
        exigir(m.size() <= TAMANHO_MAXIMO && m.stream().allMatch(l -> l == null || l.size() <= TAMANHO_MAXIMO),
                "O limite é de 10 linhas e 10 colunas");
        for (List<Double> linha : m) {
            validarVetor(linha, nome);
            exigir(linha.size() == m.get(0).size(), nome + " tem linhas de tamanhos diferentes");
        }
    }

    private static void validarQuadrada(List<List<Double>> a) {
        validarMatriz(a, "A matriz A");
        exigir(a.size() == a.get(0).size(), "A matriz A precisa ser quadrada (mesmo número de linhas e colunas)");
    }

    private static void validarMesmaDimensao(List<List<Double>> a, List<List<Double>> b) {
        validarMatriz(a, "A matriz A");
        validarMatriz(b, "A matriz B");
        exigir(a.size() == b.size() && a.get(0).size() == b.get(0).size(),
                "As matrizes A e B precisam ter as mesmas dimensões");
    }

    private String toSymjaMatrix(List<List<Double>> matrix) {
        String rows = matrix.stream()
                .map(row -> "{" + row.stream().map(String::valueOf).collect(Collectors.joining(", ")) + "}")
                .collect(Collectors.joining(", "));
        return "{" + rows + "}";
    }

    private String toSymjaVector(List<Double> vector) {
        return "{" + vector.stream().map(String::valueOf).collect(Collectors.joining(", ")) + "}";
    }

    private String evaluate(String expression) {
        ExprEvaluator evaluator = new ExprEvaluator(); // thread-safe, new instance per request
        return evaluator.evaluate(expression).toString();
    }

    /** Quando não consegue calcular, o Symja devolve a própria chamada, ex.: "Inverse(...)". */
    private String evaluateOu(String funcao, String argumentos, String mensagem) {
        String resultado = evaluate(funcao + "[" + argumentos + "]");
        exigir(!resultado.startsWith(funcao + "("), mensagem);
        return resultado;
    }

    public String somarMatrizes(List<List<Double>> a, List<List<Double>> b) {
        validarMesmaDimensao(a, b);
        return evaluate(toSymjaMatrix(a) + " + " + toSymjaMatrix(b));
    }

    public String subtrairMatrizes(List<List<Double>> a, List<List<Double>> b) {
        validarMesmaDimensao(a, b);
        return evaluate(toSymjaMatrix(a) + " - " + toSymjaMatrix(b));
    }

    public String multiplicarMatrizes(List<List<Double>> a, List<List<Double>> b) {
        validarMatriz(a, "A matriz A");
        validarMatriz(b, "A matriz B");
        exigir(a.get(0).size() == b.size(), "O número de colunas de A precisa ser igual ao número de linhas de B");
        return evaluateOu("Dot", toSymjaMatrix(a) + ", " + toSymjaMatrix(b), "Não foi possível multiplicar as matrizes");
    }

    public String determinante(List<List<Double>> a) {
        validarQuadrada(a);
        return evaluateOu("Det", toSymjaMatrix(a), "Não foi possível calcular o determinante");
    }

    public String inversa(List<List<Double>> a) {
        validarQuadrada(a);
        return evaluateOu("Inverse", toSymjaMatrix(a), "A matriz é singular (determinante zero) e não tem inversa");
    }

    public String transposta(List<List<Double>> a) {
        validarMatriz(a, "A matriz A");
        return evaluateOu("Transpose", toSymjaMatrix(a), "Não foi possível transpor a matriz");
    }

    public String autovalores(List<List<Double>> a) {
        validarQuadrada(a);
        return evaluateOu("Eigenvalues", toSymjaMatrix(a), "Não foi possível calcular os autovalores");
    }

    public String autovetores(List<List<Double>> a) {
        validarQuadrada(a);
        return evaluateOu("Eigenvectors", toSymjaMatrix(a), "Não foi possível calcular os autovetores");
    }

    public String produtoEscalar(List<Double> u, List<Double> v) {
        validarVetor(u, "O vetor u");
        validarVetor(v, "O vetor v");
        exigir(u.size() == v.size(), "Os vetores u e v precisam ter o mesmo tamanho");
        return evaluateOu("Dot", toSymjaVector(u) + ", " + toSymjaVector(v), "Não foi possível calcular o produto escalar");
    }

    public String produtoVetorial(List<Double> u, List<Double> v) {
        validarVetor(u, "O vetor u");
        validarVetor(v, "O vetor v");
        exigir(u.size() == 3 && v.size() == 3, "O produto vetorial exige dois vetores de 3 componentes");
        return evaluateOu("Cross", toSymjaVector(u) + ", " + toSymjaVector(v), "Não foi possível calcular o produto vetorial");
    }

    public String norma(List<Double> u) {
        validarVetor(u, "O vetor u");
        return evaluateOu("Norm", toSymjaVector(u), "Não foi possível calcular a norma");
    }

    public String resolverSistema(List<List<Double>> a, List<Double> b) {
        validarMatriz(a, "A matriz A");
        validarVetor(b, "O vetor de resultados");
        exigir(a.size() == b.size(), "O vetor de resultados precisa ter um valor para cada linha de A");
        return evaluateOu("LinearSolve", toSymjaMatrix(a) + ", " + toSymjaVector(b), "O sistema não tem solução");
    }
}

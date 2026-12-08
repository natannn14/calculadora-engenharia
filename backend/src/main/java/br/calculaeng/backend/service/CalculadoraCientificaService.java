package br.calculaeng.backend.service;

import br.calculaeng.backend.dto.CalculadoraCientificaRequest;
import br.calculaeng.backend.dto.EngineResultDto;
import br.calculaeng.backend.dto.EngineStepDto;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.MathContext;

import java.util.Collections;

@Service
public class CalculadoraCientificaService {

    public EngineResultDto calcular(CalculadoraCientificaRequest req) {
        String operacao = req.getOperacao();
        
        if ("pi".equals(operacao)) return buildResult(getPi(), "π", null, null);
        if ("e".equals(operacao)) return buildResult(getE(), "e", null, null);
        if ("phi".equals(operacao)) return buildResult(getPhi(), "φ (Proporção Áurea)", null, null);

        exigir(req.getA() != null, "Informe o valor");
        double a = req.getA();
        boolean isGraus = req.getIsGraus() != null ? req.getIsGraus() : false;
        String unidade = isGraus ? "°" : " rad";

        switch (operacao) {
            case "seno":
                return buildResult(semResiduo(seno(a, isGraus), a), String.format("sen(%.4f%s)", a, unidade), null, null);
            case "cosseno":
                return buildResult(semResiduo(cosseno(a, isGraus), a), String.format("cos(%.4f%s)", a, unidade), null, null);
            case "tangente":
                return buildResult(semResiduo(tangente(a, isGraus), a), String.format("tan(%.4f%s)", a, unidade), null, null);
            case "arcoSeno":
                return buildResult(arcoSeno(a, isGraus), String.format("arcsen(%.4f)", a), null, isGraus ? "°" : " rad");
            case "arcoCosseno":
                return buildResult(arcoCosseno(a, isGraus), String.format("arccos(%.4f)", a), null, isGraus ? "°" : " rad");
            case "arcoTangente":
                return buildResult(arcoTangente(a, isGraus), String.format("arctan(%.4f)", a), null, isGraus ? "°" : " rad");
            case "senoHiperbolico":
                return buildResult(senoHiperbolico(a), String.format("senh(%.4f)", a), null, null);
            case "cossenoHiperbolico":
                return buildResult(cossenoHiperbolico(a), String.format("cosh(%.4f)", a), null, null);
            case "tangenteHiperbolico":
                return buildResult(tangenteHiperbolico(a), String.format("tanh(%.4f)", a), null, null);
            case "log10":
                return buildResult(log10(a), String.format("log10(%.4f)", a), null, null);
            case "ln":
                return buildResult(ln(a), String.format("ln(%.4f)", a), null, null);
            case "exponencial":
                return buildResult(exponencial(a), String.format("e^(%.4f)", a), null, null);
            case "logBase":
                exigir(req.getBase() != null, "Informe a base do logaritmo");
                double base = req.getBase();
                return buildResult(logBase(a, base), String.format("log_%.4f(%.4f)", base, a), null, null);
            default:
                throw new IllegalArgumentException("Operação inválida: " + operacao);
        }
    }

    private EngineResultDto buildResult(double value, String operationDesc, String usedFormulaId, String resultUnit) {
        exigir(Double.isFinite(value), "O resultado é grande demais para ser representado");
        // O double tem cerca de 16 dígitos; o último é sobra de arredondamento (sen 30° = 0,49999999999999994).
        value = new BigDecimal(value).round(new MathContext(15)).doubleValue();

        EngineStepDto step = EngineStepDto.builder()
                .index(1)
                .description(String.format("Calculando %s", operationDesc))
                .intermediateValue(String.valueOf(value))
                .build();

        return EngineResultDto.builder()
                .result(value)
                .resultUnit(resultUnit)
                .usedFormulaId(usedFormulaId)
                .calculationSteps(Collections.singletonList(step))
                .build();
    }

    public double seno(double angulo, boolean isGraus) {
        return Math.sin(isGraus ? Math.toRadians(angulo) : angulo);
    }

    public double cosseno(double angulo, boolean isGraus) {
        return Math.cos(isGraus ? Math.toRadians(angulo) : angulo);
    }

    public double tangente(double angulo, boolean isGraus) {
        double rad = isGraus ? Math.toRadians(angulo) : angulo;
        exigir(Math.abs(Math.cos(rad)) > 1e-12, "A tangente não é definida para esse ângulo");
        return Math.tan(rad);
    }

    public double arcoSeno(double valor, boolean isGraus) {
        exigir(valor >= -1 && valor <= 1, "O valor precisa estar entre -1 e 1");
        double rad = Math.asin(valor);
        return isGraus ? Math.toDegrees(rad) : rad;
    }

    public double arcoCosseno(double valor, boolean isGraus) {
        exigir(valor >= -1 && valor <= 1, "O valor precisa estar entre -1 e 1");
        double rad = Math.acos(valor);
        return isGraus ? Math.toDegrees(rad) : rad;
    }

    public double arcoTangente(double valor, boolean isGraus) {
        double rad = Math.atan(valor);
        return isGraus ? Math.toDegrees(rad) : rad;
    }

    public double senoHiperbolico(double x) {
        return Math.sinh(x);
    }

    public double cossenoHiperbolico(double x) {
        return Math.cosh(x);
    }

    public double tangenteHiperbolico(double x) {
        return Math.tanh(x);
    }

    public double log10(double x) {
        exigirLogaritmando(x);
        return Math.log10(x);
    }

    public double ln(double x) {
        exigirLogaritmando(x);
        return Math.log(x);
    }

    public double logBase(double x, double base) {
        exigirLogaritmando(x);
        exigir(base > 0 && base != 1, "A base precisa ser positiva e diferente de 1");
        return Math.log(x) / Math.log(base);
    }

    public double exponencial(double x) {
        return Math.exp(x);
    }

    public double getPi() {
        return Math.PI;
    }

    public double getE() {
        return Math.E;
    }

    /** sen 180° dá 1,2E-16 no computador: para um ângulo que não é quase zero, isso é zero. */
    private static double semResiduo(double valor, double angulo) {
        return Math.abs(valor) < 1e-15 && Math.abs(angulo) > 1e-6 ? 0.0 : valor;
    }

    private static void exigir(boolean condicao, String mensagem) {
        if (!condicao) throw new IllegalArgumentException(mensagem);
    }

    private static void exigirLogaritmando(double x) {
        exigir(x > 0, "O logaritmo só existe para valores positivos");
    }

    public double getPhi() {
        return (1 + Math.sqrt(5)) / 2;
    }
}

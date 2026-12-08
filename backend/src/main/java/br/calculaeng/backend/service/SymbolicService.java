package br.calculaeng.backend.service;

import br.calculaeng.backend.dto.SymbolicRequest;
import br.calculaeng.backend.dto.SymbolicResponse;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

@Service
public class SymbolicService {

    private static final Duration LIMITE = Duration.ofSeconds(5);

    private final AvaliadorIsolado avaliador;

    @Autowired
    public SymbolicService(@Value("${app.calculo.processos:2}") int processos,
                           @Value("${app.calculo.memoria:256m}") String memoria) {
        this.avaliador = new AvaliadorIsolado(processos, memoria, LIMITE);
    }

    public SymbolicService() {
        this(2, "256m");
    }

    @PostConstruct
    void aquecer() {
        Thread partida = new Thread(() -> {
            try {
                avaliador.aquecer();
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });
        partida.setDaemon(true);
        partida.start();
    }

    @PreDestroy
    void encerrar() {
        avaliador.close();
    }

    private static void exigirSubintervalos(int n) {
        if (n <= 0) throw new IllegalArgumentException("O número de subintervalos precisa ser maior que zero");
    }

    private String normalize(String expr) {
        if (expr == null) return "";
        return expr.replaceAll("(?i)\\btg\\b", "tan")
                   .replaceAll("(?i)\\bsen\\b", "sin")
                   .replaceAll("(?i)\\bln\\b", "log")
                   .replaceAll("(?i)\\barcsen\\b", "arcsin")
                   .replaceAll("(?i)\\barctg\\b", "arctan");
    }

    public SymbolicResponse process(SymbolicRequest req) {
        SymbolicResponse resp = new SymbolicResponse();
        resp.setInput(req.getExpr());
        resp.setTask(req.getTask());

        String resultExpr;
        List<String> steps = new ArrayList<>();

        try {
            String exprStr = normalize(req.getExpr());
            
            switch (req.getTask()) {
                case "derive":
                    String derivCmd = "D(" + exprStr + ", " + req.getVariable() + ")";
                    resultExpr = avaliador.avaliar(derivCmd);
                    steps.add("Derivar " + exprStr + " em relação a " + req.getVariable());
                    steps.add("Resultado: " + resultExpr);
                    break;

                case "integrate":
                    String intCmd = "Integrate(" + exprStr + ", " + req.getVariable() + ")";
                    resultExpr = avaliador.avaliar(intCmd);
                    steps.add("Integrar " + exprStr + " em relação a " + req.getVariable());
                    steps.add("Resultado: " + resultExpr);
                    break;

                case "simplify":
                    resultExpr = avaliador.avaliar("Simplify(" + exprStr + ")");
                    steps.add("Simplificar " + exprStr);
                    steps.add("Resultado: " + resultExpr);
                    break;

                case "solve":
                    String solveCmd = "Solve(" + exprStr + " == 0, " + req.getVariable() + ")";
                    resultExpr = avaliador.avaliar(solveCmd);
                    steps.add("Resolver " + exprStr + " == 0 para " + req.getVariable());
                    steps.add("Resultado: " + resultExpr);
                    break;

                case "expand":
                    resultExpr = avaliador.avaliar("Expand(" + exprStr + ")");
                    steps.add("Expandir " + exprStr);
                    steps.add("Resultado: " + resultExpr);
                    break;

                case "factor":
                    resultExpr = avaliador.avaliar("Factor(" + exprStr + ")");
                    steps.add("Fatorar " + exprStr);
                    steps.add("Resultado: " + resultExpr);
                    break;

                case "limit":
                    String limCmd = "Limit(" + exprStr + ", " + req.getVariable() + "->0)";
                    resultExpr = avaliador.avaliar(limCmd);
                    steps.add("Calcular limite de " + exprStr + " quando " + req.getVariable() + " → 0");
                    steps.add("Resultado: " + resultExpr);
                    break;

                case "taylor":
                    String taylorCmd = "Series(" + exprStr + ", {" + req.getVariable() + ", 0, 5})";
                    resultExpr = avaliador.avaliar(taylorCmd);
                    steps.add("Expandir " + exprStr + " em Série de Taylor ao redor de 0 (ordem 5)");
                    steps.add("Resultado: " + resultExpr);
                    break;
                    
                case "partial_derivative":
                    String pDerivCmd = "D(" + exprStr + ", " + req.getVariable() + ")";
                    resultExpr = avaliador.avaliar(pDerivCmd);
                    steps.add("Derivada parcial de " + exprStr + " em relação a " + req.getVariable());
                    steps.add("Resultado: " + resultExpr);
                    break;
                    
                case "integral_trapezio":
                    double a = req.getLowerLimit() != null ? req.getLowerLimit() : 0.0;
                    double b = req.getUpperLimit() != null ? req.getUpperLimit() : 1.0;
                    int n = req.getSubintervals() != null ? req.getSubintervals() : 100;
                    exigirSubintervalos(n);
                    double h = (b - a) / n;
                    String varT = req.getVariable();
                    
                    String trapCmd = String.format(java.util.Locale.US, "N(%f/2 * ((%s /. %s->%f) + 2 * Sum(%s /. %s->(%f + i*%f), {i, 1, %d}) + (%s /. %s->%f)))",
                            h, exprStr, varT, a, exprStr, varT, a, h, n - 1, exprStr, varT, b);
                            
                    resultExpr = avaliador.avaliar(trapCmd);
                    steps.add(String.format("Integração Numérica (Regra do Trapézio) com n=%d subintervalos", n));
                    steps.add(String.format("Limites: a = %f, b = %f", a, b));
                    steps.add("Resultado Aproximado: " + resultExpr);
                    break;
                    
                case "integral_simpson":
                    double as = req.getLowerLimit() != null ? req.getLowerLimit() : 0.0;
                    double bs = req.getUpperLimit() != null ? req.getUpperLimit() : 1.0;
                    int ns = req.getSubintervals() != null ? req.getSubintervals() : 100;
                    exigirSubintervalos(ns);
                    if (ns % 2 != 0) ns++; // Simpson requer N par
                    double hs = (bs - as) / ns;
                    String varS = req.getVariable();
                    
                    String simpCmd = String.format(java.util.Locale.US, "N(%f/3 * ((%s /. %s->%f) + 4 * Sum(%s /. %s->(%f + (2*i-1)*%f), {i, 1, %d}) + 2 * Sum(%s /. %s->(%f + 2*i*%f), {i, 1, %d}) + (%s /. %s->%f)))",
                            hs, exprStr, varS, as, exprStr, varS, as, hs, ns / 2, exprStr, varS, as, hs, (ns / 2) - 1, exprStr, varS, bs);
                            
                    resultExpr = avaliador.avaliar(simpCmd);
                    steps.add(String.format("Integração Numérica (Regra de Simpson 1/3) com n=%d subintervalos", ns));
                    steps.add(String.format("Limites: a = %f, b = %f", as, bs));
                    steps.add("Resultado Aproximado: " + resultExpr);
                    break;

                case "mdc":
                    resultExpr = avaliador.avaliar("GCD(" + exprStr + ")");
                    steps.add("Calcular Máximo Divisor Comum de " + exprStr);
                    steps.add("Resultado: " + resultExpr);
                    break;

                case "mmc":
                    resultExpr = avaliador.avaliar("LCM(" + exprStr + ")");
                    steps.add("Calcular Mínimo Múltiplo Comum de " + exprStr);
                    steps.add("Resultado: " + resultExpr);
                    break;

                case "fraction_to_decimal":
                    resultExpr = avaliador.avaliar("N(" + exprStr + ")");
                    steps.add("Converter fração " + exprStr + " para decimal");
                    steps.add("Resultado: " + resultExpr);
                    break;

                case "decimal_to_fraction":
                    resultExpr = avaliador.avaliar("Rationalize(" + exprStr + ")");
                    steps.add("Converter decimal " + exprStr + " para fração");
                    steps.add("Resultado: " + resultExpr);
                    break;

                case "solve_system":
                    // Exemplo: exprStr = "{x+y==10, x-y==2}" and req.getVariable() = "{x,y}"
                    String solveSysCmd = "Solve(" + exprStr + ", " + req.getVariable() + ")";
                    resultExpr = avaliador.avaliar(solveSysCmd);
                    steps.add("Resolver sistema: " + exprStr + " para as variáveis " + req.getVariable());
                    steps.add("Resultado (estruturado via Symja): " + resultExpr);
                    break;

                default:
                    throw new IllegalArgumentException("Tarefa desconhecida: " + req.getTask());
            }

            resp.setResult(resultExpr);
            resp.setSteps(steps);
            return resp;
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Cálculo interrompido", e);
        }
    }
}

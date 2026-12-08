package br.calculaeng.backend.service;

import br.calculaeng.backend.dto.BeamRequest;
import br.calculaeng.backend.dto.EngineGraphDto;
import br.calculaeng.backend.dto.EngineResultDto;
import br.calculaeng.backend.dto.EngineStepDto;
import br.calculaeng.backend.dto.EngineVariableDto;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.util.*;

@Service
public class BeamService {

    /** Número como se escreve em português: duas casas, ou três algarismos quando é menor que 1. */
    private static String br(double valor) {
        BigDecimal exato = BigDecimal.valueOf(valor);
        BigDecimal curto = Math.abs(valor) < 1 ? exato.round(new MathContext(3)) : exato.setScale(2, RoundingMode.HALF_UP);
        DecimalFormat formato = new DecimalFormat("#,##0.##########", DecimalFormatSymbols.getInstance(Locale.forLanguageTag("pt-BR")));
        return formato.format(curto);
    }

    public EngineResultDto calculate(BeamRequest req) {
        double L = req.getSpan().getValue();
        double w = req.getLoad().getValue();
        String spanUnit = req.getSpan().getUnit() != null ? req.getSpan().getUnit() : "m";
        String loadUnit = req.getLoad().getUnit() != null ? req.getLoad().getUnit() : "kN/m";

        // !(x > 0) também recusa NaN, que o JSON aceita como texto
        if (!(L > 0)) throw new IllegalArgumentException("O vão (L) deve ser positivo.");
        if (!(w > 0)) throw new IllegalArgumentException("A carga (w) deve ser positiva.");

        double W = w * L;
        double RA = W / 2.0;
        double RB = W / 2.0;
        double Mmax = w * L * L / 8.0;
        double Vmax = RA;
        if (!Double.isFinite(W) || !Double.isFinite(Mmax)) {
            throw new IllegalArgumentException("Valores grandes demais para calcular.");
        }

        String forceUnit = loadUnit.replace("/m", "").replace("/ft", "");
        String momentUnit = forceUnit + "·" + spanUnit;

        List<EngineStepDto> steps = new ArrayList<>();
        steps.add(EngineStepDto.builder().index(1).description("Dados: L = " + br(L) + " " + spanUnit + ", w = " + br(w) + " " + loadUnit).build());
        steps.add(EngineStepDto.builder().index(2).description("Carga total sobre a viga: W = w × L = " + br(w) + " × " + br(L) + " = " + br(W) + " " + forceUnit).build());
        steps.add(EngineStepDto.builder().index(3).description("Como a viga é simétrica, cada apoio recebe metade: RA = RB = W / 2 = " + br(W) + " / 2 = " + br(RA) + " " + forceUnit).build());
        steps.add(EngineStepDto.builder().index(4).description("Cortante máximo (junto aos apoios): Vmax = RA = " + br(Vmax) + " " + forceUnit).build());
        steps.add(EngineStepDto.builder().index(5).description("Momento máximo (no meio do vão): Mmax = w × L² / 8 = " + br(w) + " × " + br(L) + "² / 8 = " + br(Mmax) + " " + momentUnit).build());

        int n = 50;
        List<Double> positions = new ArrayList<>();
        List<Double> momentDiagram = new ArrayList<>();
        List<Double> shearDiagram = new ArrayList<>();

        for (int i = 0; i <= n; i++) {
            double x = L * i / n;
            double Mx = RA * x - w * x * x / 2.0;
            double Vx = RA - w * x;
            positions.add(x);
            momentDiagram.add(Mx);
            shearDiagram.add(Vx);
        }

        List<EngineVariableDto> intermediateResults = new ArrayList<>();
        intermediateResults.add(EngineVariableDto.builder().symbol("RA").name("Reação no Apoio A").value(RA).unit(forceUnit).build());
        intermediateResults.add(EngineVariableDto.builder().symbol("RB").name("Reação no Apoio B").value(RB).unit(forceUnit).build());
        intermediateResults.add(EngineVariableDto.builder().symbol("Vmax").name("Esforço Cortante Máximo").value(Vmax).unit(forceUnit).build());
        intermediateResults.add(EngineVariableDto.builder().symbol("Mmax").name("Momento Fletor Máximo").value(Mmax).unit(momentUnit).build());

        Map<String, Object> graphData = new HashMap<>();
        graphData.put("positions", positions);
        graphData.put("momentDiagram", momentDiagram);
        graphData.put("shearDiagram", shearDiagram);

        EngineGraphDto graph = EngineGraphDto.builder()
                .type("BEAM_DIAGRAM")
                .data(graphData)
                .build();

        return EngineResultDto.builder()
                .result("Mmax = " + br(Mmax) + " " + momentUnit + ", Vmax = " + br(Vmax) + " " + forceUnit)
                .resultUnit("")
                .usedFormulaId("momento-fletor")
                .intermediateResults(intermediateResults)
                .calculationSteps(steps)
                .graphs(Collections.singletonList(graph))
                .assumptions(Arrays.asList("Viga bi-apoiada ideal", "Material linear elástico", "Carga uniformemente distribuída"))
                .build();
    }
}

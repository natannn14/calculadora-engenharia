package br.calculaeng.backend.service;

import br.calculaeng.backend.dto.BeamRequest;
import br.calculaeng.backend.dto.EngineResultDto;
import br.calculaeng.backend.dto.EngineStepDto;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** Viga bi-apoiada com carga uniforme: os pontos dos diagramas têm de obedecer à estática. */
class BeamServiceTest {

    private static EngineResultDto calcular(double vao, double carga) {
        BeamRequest pedido = new BeamRequest();
        pedido.setSpan(medida(vao, "m"));
        pedido.setLoad(medida(carga, "kN/m"));
        return new BeamService().calculate(pedido);
    }

    private static BeamRequest.Measurement medida(double valor, String unidade) {
        BeamRequest.Measurement medida = new BeamRequest.Measurement();
        medida.setValue(valor);
        medida.setUnit(unidade);
        return medida;
    }

    @SuppressWarnings("unchecked")
    private static List<Double> serie(EngineResultDto resultado, String nome) {
        return (List<Double>) ((Map<String, Object>) resultado.getGraphs().get(0).getData()).get(nome);
    }

    @ParameterizedTest
    @CsvSource({"6, 10", "4.5, 3", "0.001, 2", "120, 0.35"})
    void diagramasObedecemAEstatica(double vao, double carga) {
        EngineResultDto resultado = calcular(vao, carga);
        List<Double> x = serie(resultado, "positions");
        List<Double> v = serie(resultado, "shearDiagram");
        List<Double> m = serie(resultado, "momentDiagram");
        double reacao = carga * vao / 2;
        double momentoMaximo = carga * vao * vao / 8;
        double folgaV = reacao * 1e-9;
        double folgaM = momentoMaximo * 1e-9;
        int ultimo = x.size() - 1;

        assertEquals(51, x.size());
        assertEquals(0, x.get(0));
        assertEquals(vao, x.get(ultimo), vao * 1e-9);
        assertEquals(vao / 2, x.get(25), vao * 1e-9);

        assertEquals(reacao, v.get(0), folgaV);
        assertEquals(-reacao, v.get(ultimo), folgaV);
        assertEquals(0, v.get(25), folgaV);
        assertEquals(0, m.get(0), folgaM);
        assertEquals(0, m.get(ultimo), folgaM);
        assertEquals(momentoMaximo, m.get(25), folgaM);

        for (int i = 1; i <= ultimo; i++) {
            double passo = x.get(i) - x.get(i - 1);
            // dV/dx = -w e dM/dx = V (a média dos extremos é exata, pois V é uma reta)
            assertEquals(-carga * passo, v.get(i) - v.get(i - 1), folgaV);
            assertEquals((v.get(i) + v.get(i - 1)) / 2 * passo, m.get(i) - m.get(i - 1), folgaM);
            assertEquals(m.get(i), m.get(ultimo - i), folgaM);
            assertTrue(m.get(i) <= momentoMaximo + folgaM);
        }
    }

    @Test
    void textosUsamVirgulaDecimal() {
        EngineResultDto resultado = calcular(4.5, 3);

        assertEquals("Mmax = 7,59 kN·m, Vmax = 6,75 kN", resultado.getResult());
        assertEquals("Momento máximo (no meio do vão): Mmax = w × L² / 8 = 3 × 4,5² / 8 = 7,59 kN·m",
                resultado.getCalculationSteps().stream().map(EngineStepDto::getDescription).toList().get(4));
    }

    @Test
    void valorPequenoNaoViraZeroNoTexto() {
        assertEquals("Mmax = 0,00000025 kN·m, Vmax = 0,001 kN", calcular(0.001, 2).getResult());
    }
}

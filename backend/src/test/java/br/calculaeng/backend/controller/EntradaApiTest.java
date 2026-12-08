package br.calculaeng.backend.controller;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.Collections;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Pedido incompleto ou absurdo responde 400, em vez de calcular com zero ou devolver Infinity. */
@SpringBootTest
@AutoConfigureMockMvc
class EntradaApiTest {

    @Autowired
    private MockMvc mockMvc;

    private ResultActions postJson(String url, String corpo) throws Exception {
        return mockMvc.perform(post(url).contentType(MediaType.APPLICATION_JSON).content(corpo));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "{\"operacao\":\"somar\",\"a\":1}",
            "{\"operacao\":\"somar\",\"b\":1}",
            "{\"operacao\":\"raizQuadrada\"}",
            "{\"operacao\":\"dividir\",\"a\":1,\"b\":null}",
    })
    void basicaSemUmValor(String corpo) throws Exception {
        postJson("/api/basico/calcular", corpo)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erro").isNotEmpty());
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', value = {
            "/api/cientifico/calcular | {\"operacao\":\"seno\"}",
            "/api/cientifico/calcular | {\"operacao\":\"logBase\",\"a\":8,\"base\":null}",
            "/api/complexos | {\"operacao\":\"add\",\"real1\":1,\"imag1\":2}",
            "/api/complexos | {\"operacao\":\"to_rect\",\"modulo\":1}",
            "/api/templates/beam | {\"span\":{\"value\":1e200,\"unit\":\"m\"},\"load\":{\"value\":1e200,\"unit\":\"kN/m\"}}",
            "/api/templates/beam | {\"span\":{\"value\":\"NaN\",\"unit\":\"m\"},\"load\":{\"value\":10,\"unit\":\"kN/m\"}}",
    })
    void respondeComMensagem(String url, String corpo) throws Exception {
        postJson(url, corpo)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.warnings[0].message").isNotEmpty());
    }

    @Test
    void constanteNaoPrecisaDeValor() throws Exception {
        postJson("/api/cientifico/calcular", "{\"operacao\":\"pi\"}").andExpect(status().isOk());
    }

    @Test
    void matrizMaiorQueATelaPermiteERecusada() throws Exception {
        String linha = "[" + String.join(",", Collections.nCopies(11, "1")) + "]";
        String matriz = "[" + String.join(",", Collections.nCopies(11, linha)) + "]";

        postJson("/api/matrizes/calcular", "{\"operacao\":\"determinante\",\"matrizA\":" + matriz + "}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erro").value("O limite é de 10 linhas e 10 colunas"));
    }

    @ParameterizedTest
    @CsvSource({"seno, 30, 0.5", "cosseno, 60, 0.5", "seno, 180, 0.0", "tangente, 45, 1.0"})
    void anguloNaoMostraSobraDeArredondamento(String operacao, int angulo, double esperado) throws Exception {
        postJson("/api/cientifico/calcular",
                "{\"operacao\":\"" + operacao + "\",\"a\":" + angulo + ",\"isGraus\":true}")
                .andExpect(jsonPath("$.result").value(esperado))
                .andExpect(jsonPath("$.calculationSteps[0].intermediateValue").value(String.valueOf(esperado)));
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', value = {
            "integral_trapezio | 1 | 0 | 0.0001 | 1000 | 1.0E-4",
            "integral_simpson | 1 | 0 | 0.0001 | 1000 | 1.0E-4",
            "integral_trapezio | x | 0 | 3 | 7 | 4.5",
    })
    void integralNumericaNaoTruncaOPasso(String task, String expr, double a, double b, int n, double esperado)
            throws Exception {
        String resposta = postJson("/api/symbolic", "{\"task\":\"" + task + "\",\"expr\":\"" + expr
                + "\",\"variable\":\"x\",\"lowerLimit\":" + a + ",\"upperLimit\":" + b + ",\"subintervals\":" + n + "}")
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        String valor = com.jayway.jsonpath.JsonPath.<String>read(resposta, "$.result").replace("*10^", "E");
        org.junit.jupiter.api.Assertions.assertEquals(esperado, Double.parseDouble(valor), esperado * 1e-6);
    }

    @ParameterizedTest
    @ValueSource(strings = {"x^2==4", "x^2=4", "x^2-4"})
    void resolverAceitaEquacaoComSinalDeIgual(String expr) throws Exception {
        postJson("/api/symbolic", "{\"task\":\"solve\",\"expr\":\"" + expr + "\",\"variable\":\"x\"}")
                .andExpect(jsonPath("$.result").value("{{x->-2},{x->2}}"));
    }

    @Test
    void sistemaAceitaUmSinalDeIgual() throws Exception {
        postJson("/api/symbolic", "{\"task\":\"solve_system\",\"expr\":\"{x+y=10, x-y=2}\",\"variable\":\"{x,y}\"}")
                .andExpect(jsonPath("$.result").value("{{x->6,y->4}}"));
    }
}

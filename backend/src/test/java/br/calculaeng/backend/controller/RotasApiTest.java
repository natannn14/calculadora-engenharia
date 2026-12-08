package br.calculaeng.backend.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Um caso de sucesso por rota de cálculo, conferindo os campos que o frontend lê.
 * (GET /api/health está em HealthControllerTest.)
 */
@SpringBootTest
@AutoConfigureMockMvc
class RotasApiTest {

    @Autowired
    private MockMvc mockMvc;

    private ResultActions postJson(String url, String corpo) throws Exception {
        return mockMvc.perform(post(url).contentType(MediaType.APPLICATION_JSON).content(corpo));
    }

    @Test
    void basico() throws Exception {
        postJson("/api/basico/calcular", """
                {"operacao":"somar","a":2,"b":3}""")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resultado").value(5.0));
    }

    @Test
    void cientifico() throws Exception {
        postJson("/api/cientifico/calcular", """
                {"operacao":"log10","a":100}""")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result").value(2.0))
                .andExpect(jsonPath("$.calculationSteps[0].description").exists());
    }

    @Test
    void simbolico() throws Exception {
        // O front converte "steps" em passos quando a resposta não traz "calculationSteps".
        postJson("/api/symbolic", """
                {"task":"derive","expr":"x^2","variable":"x","lang":"pt-BR"}""")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.result").value("2*x"))
                .andExpect(jsonPath("$.steps[1]").value("Resultado: 2*x"))
                .andExpect(jsonPath("$.calculationSteps").doesNotExist())
                .andExpect(jsonPath("$.resultado").doesNotExist());
    }

    @Test
    void complexos() throws Exception {
        postJson("/api/complexos", """
                {"operacao":"add","real1":1,"imag1":2,"real2":3,"imag2":4}""")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resultado").value("4.0000 + j6.0000"))
                .andExpect(jsonPath("$.passos[0]").exists());
    }

    @Test
    void estatistica() throws Exception {
        postJson("/api/estatistica/calcular", """
                {"operacao":"media","dados":[1,2,3]}""")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resultado").value(2.0));
    }

    @Test
    void matrizes() throws Exception {
        postJson("/api/matrizes/calcular", """
                {"operacao":"somaMatriz","matrizA":[[1,2],[3,4]],"matrizB":[[1,1],[1,1]]}""")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resultado").value("{{2.0,3.0},{4.0,5.0}}"));
    }

    @Test
    void viga() throws Exception {
        postJson("/api/templates/beam", """
                {"span":{"value":6,"unit":"m"},"load":{"value":10,"unit":"kN/m"}}""")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.intermediateResults[0].value").value(30.0))
                .andExpect(jsonPath("$.intermediateResults[3].value").value(45.0))
                .andExpect(jsonPath("$.calculationSteps[0].index").value(1));
    }
}

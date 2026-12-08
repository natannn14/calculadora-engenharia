package br.calculaeng.backend.controller;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Valores fora do domínio da função não podem sair como NaN ou Infinity com status 200. */
@SpringBootTest
@AutoConfigureMockMvc
class DominioApiTest {

    @Autowired
    private MockMvc mockMvc;

    private ResultActions postJson(String url, String corpo) throws Exception {
        return mockMvc.perform(post(url).contentType(MediaType.APPLICATION_JSON).content(corpo));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "{\"operacao\":\"ln\",\"a\":0}",
            "{\"operacao\":\"log10\",\"a\":-1}",
            "{\"operacao\":\"logBase\",\"a\":8,\"base\":1}",
            "{\"operacao\":\"logBase\",\"a\":8,\"base\":-2}",
            "{\"operacao\":\"arcoSeno\",\"a\":2}",
            "{\"operacao\":\"arcoCosseno\",\"a\":-2}",
            "{\"operacao\":\"tangente\",\"a\":90,\"isGraus\":true}",
            "{\"operacao\":\"exponencial\",\"a\":1000}",
    })
    void cientificaForaDoDominioResponde400(String corpo) throws Exception {
        postJson("/api/cientifico/calcular", corpo)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.warnings[0].message").isNotEmpty());
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "{\"task\":\"integral_trapezio\",\"expr\":\"x^2\",\"variable\":\"x\",\"subintervals\":0}",
            "{\"task\":\"integral_simpson\",\"expr\":\"x^2\",\"variable\":\"x\",\"subintervals\":-2}",
    })
    void integralNumericaSemSubintervalosResponde400(String corpo) throws Exception {
        postJson("/api/symbolic", corpo)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.warnings[0].message").isNotEmpty());
    }
}

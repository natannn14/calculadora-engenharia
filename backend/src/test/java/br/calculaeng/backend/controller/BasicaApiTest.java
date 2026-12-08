package br.calculaeng.backend.controller;

import org.junit.jupiter.api.Test;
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

@SpringBootTest
@AutoConfigureMockMvc
class BasicaApiTest {

    @Autowired
    private MockMvc mockMvc;

    private ResultActions calcular(String corpo) throws Exception {
        return mockMvc.perform(post("/api/basico/calcular")
                .contentType(MediaType.APPLICATION_JSON).content(corpo));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "{\"operacao\":\"dividir\",\"a\":1,\"b\":0}",
            "{\"operacao\":\"raizQuadrada\",\"a\":-1}",
            "{\"operacao\":\"fatorial\",\"a\":21}",
            "{\"operacao\":\"fatorial\",\"a\":5.7}",
            "{\"operacao\":\"potencia\",\"a\":10,\"b\":1000}",
            "{\"operacao\":\"raizNesima\",\"a\":-8,\"b\":2}",
            "{\"operacao\":\"raizNesima\",\"a\":-8,\"b\":2.5}",
    })
    void entradaSemResultadoValidoResponde400ComErro(String corpo) throws Exception {
        calcular(corpo)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erro").isNotEmpty());
    }

    @Test
    void maiorFatorialSuportado() throws Exception {
        calcular("{\"operacao\":\"fatorial\",\"a\":20}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resultado").value(2432902008176640000L));
    }

    @Test
    void raizImparDeNumeroNegativo() throws Exception {
        calcular("{\"operacao\":\"raizNesima\",\"a\":-8,\"b\":3}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resultado").value(-2.0));
    }
}

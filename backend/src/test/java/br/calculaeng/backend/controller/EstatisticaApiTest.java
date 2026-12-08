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

import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class EstatisticaApiTest {

    @Autowired
    private MockMvc mockMvc;

    private ResultActions calcular(String corpo) throws Exception {
        return mockMvc.perform(post("/api/estatistica/calcular")
                .contentType(MediaType.APPLICATION_JSON).content(corpo));
    }

    /** Mesmo JSON que o EstatisticaForm envia. */
    @Test
    void regressaoLinearAceitaOsCamposEnviadosPeloFrontend() throws Exception {
        calcular("{\"operacao\":\"regressao_linear\",\"xDados\":[1,2,3],\"yDados\":[2,4,6]}")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resultado.b").value(2.0))
                .andExpect(jsonPath("$.resultado.a").value(0.0));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "{\"operacao\":\"media\",\"dados\":[]}",
            "{\"operacao\":\"media\",\"dados\":[1,null]}",
            "{\"operacao\":\"regressao_linear\",\"xDados\":[1,null],\"yDados\":[2,3]}",
            "{\"operacao\":\"regressao_linear\",\"xDados\":[1,1],\"yDados\":[2,3]}",
            "{\"operacao\":\"permutacao\",\"n\":200,\"k\":200}",
            "{\"operacao\":\"nao-existe\"}",
    })
    void entradaInvalidaResponde400SemDetalheInterno(String corpo) throws Exception {
        calcular(corpo)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erro").isNotEmpty())
                .andExpect(jsonPath("$.erro").value(not(containsString("java."))));
    }
}

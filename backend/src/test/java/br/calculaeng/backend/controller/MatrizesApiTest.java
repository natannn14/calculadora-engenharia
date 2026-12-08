package br.calculaeng.backend.controller;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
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
class MatrizesApiTest {

    @Autowired
    private MockMvc mockMvc;

    private ResultActions calcular(String corpo) throws Exception {
        return mockMvc.perform(post("/api/matrizes/calcular")
                .contentType(MediaType.APPLICATION_JSON).content(corpo));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            // dimensões incompatíveis
            "{\"operacao\":\"somaMatriz\",\"matrizA\":[[1,2],[3,4]],\"matrizB\":[[1]]}",
            "{\"operacao\":\"subtracaoMatriz\",\"matrizA\":[[1,2]],\"matrizB\":[[1],[2]]}",
            "{\"operacao\":\"multiplicacaoMatriz\",\"matrizA\":[[1,2]],\"matrizB\":[[1,2]]}",
            "{\"operacao\":\"determinante\",\"matrizA\":[[1,2]]}",
            "{\"operacao\":\"autovalores\",\"matrizA\":[[1,2]]}",
            "{\"operacao\":\"produtoEscalar\",\"vetorU\":[1,2],\"vetorV\":[1]}",
            "{\"operacao\":\"produtoVetorial\",\"vetorU\":[1,2],\"vetorV\":[3,4]}",
            "{\"operacao\":\"resolverSistema\",\"matrizA\":[[1,0],[0,1]],\"vetorV\":[1]}",
            // dados ausentes ou incompletos
            "{\"operacao\":\"determinante\"}",
            "{\"operacao\":\"determinante\",\"matrizA\":[[1,null],[1,2]]}",
            "{\"operacao\":\"transposta\",\"matrizA\":[[1,2],[3]]}",
            "{\"operacao\":\"norma\",\"vetorU\":[]}",
            // sem solução
            "{\"operacao\":\"inversa\",\"matrizA\":[[1,2],[2,4]]}",
            "{\"operacao\":\"resolverSistema\",\"matrizA\":[[1,1],[1,1]],\"vetorV\":[1,2]}",
    })
    void entradaSemResultadoResponde400ComErro(String corpo) throws Exception {
        calcular(corpo)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.erro").isNotEmpty());
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "{\"operacao\":\"somaMatriz\",\"matrizA\":[[1,2]],\"matrizB\":[[3,4]]}",
            "{\"operacao\":\"subtracaoMatriz\",\"matrizA\":[[1,2]],\"matrizB\":[[3,4]]}",
            "{\"operacao\":\"multiplicacaoMatriz\",\"matrizA\":[[1,2]],\"matrizB\":[[3],[4]]}",
            "{\"operacao\":\"transposta\",\"matrizA\":[[1,2]]}",
            "{\"operacao\":\"autovalores\",\"matrizA\":[[2,0],[0,3]]}",
            "{\"operacao\":\"autovetores\",\"matrizA\":[[2,0],[0,3]]}",
            "{\"operacao\":\"inversa\",\"matrizA\":[[1,2],[3,4]]}",
            "{\"operacao\":\"produtoEscalar\",\"vetorU\":[1,2],\"vetorV\":[3,4]}",
            "{\"operacao\":\"produtoVetorial\",\"vetorU\":[1,0,0],\"vetorV\":[0,1,0]}",
            "{\"operacao\":\"norma\",\"vetorU\":[3,4]}",
    })
    void operacaoValidaContinuaRespondendo200(String corpo) throws Exception {
        calcular(corpo)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resultado").isNotEmpty());
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', value = {
            "{\"operacao\":\"determinante\",\"matrizA\":[[1,2],[3,4]]}                  | -2.0",
            "{\"operacao\":\"resolverSistema\",\"matrizA\":[[1,1],[1,-1]],\"vetorV\":[10,2]} | {6.0,4.0}",
    })
    void resultadoConhecido(String corpo, String esperado) throws Exception {
        calcular(corpo)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resultado").value(esperado));
    }
}

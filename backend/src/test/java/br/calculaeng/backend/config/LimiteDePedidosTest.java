package br.calculaeng.backend.config;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.concurrent.atomic.AtomicLong;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = {
        "app.limite.pedidos-por-minuto=3",
        "app.limite.proxies-confiaveis=1",
        "app.cors.allowed-origins=https://site.exemplo"
})
@AutoConfigureMockMvc
class LimiteDePedidosTest {

    @Autowired
    MockMvc mvc;

    private MockHttpServletRequestBuilder viga(String encaminhadoPara) {
        return post("/api/templates/beam")
                .header("X-Forwarded-For", encaminhadoPara)
                .header("Origin", "https://site.exemplo")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"span\":{\"value\":6,\"unit\":\"m\"},\"load\":{\"value\":10,\"unit\":\"kN/m\"}}");
    }

    @Test
    void recusaOPedidoQuePassaDoLimiteSemAfetarOutroVisitante() throws Exception {
        for (int i = 0; i < 3; i++) {
            mvc.perform(viga("203.0.113.1")).andExpect(status().isOk());
        }

        mvc.perform(viga("203.0.113.1"))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().exists("Retry-After"))
                // sem isto o navegador esconde a mensagem e mostra "sem conexão"
                .andExpect(header().string("Access-Control-Allow-Origin", "https://site.exemplo"))
                .andExpect(jsonPath("$.erro").isNotEmpty());

        mvc.perform(viga("203.0.113.2")).andExpect(status().isOk());
    }

    @Test
    void inventarEnderecosNoCabecalhoNaoEscapaDoLimite() throws Exception {
        for (int i = 0; i < 3; i++) {
            mvc.perform(viga("10.0.0." + i + ", 203.0.113.9")).andExpect(status().isOk());
        }
        mvc.perform(viga("10.0.0.99, 203.0.113.9")).andExpect(status().isTooManyRequests());
    }

    @Test
    void healthCheckNaoEntraNaConta() throws Exception {
        for (int i = 0; i < 10; i++) {
            mvc.perform(get("/api/health")).andExpect(status().isOk());
        }
    }

    @Test
    void liberaDepoisDeUmMinuto() {
        AtomicLong agora = new AtomicLong(1_000);
        LimiteDePedidos limite = new LimiteDePedidos(1, 0, agora::get);

        assertEquals(0, limite.segundosDeEspera("a"));
        assertTrue(limite.segundosDeEspera("a") > 0);
        agora.addAndGet(60_000);
        assertEquals(0, limite.segundosDeEspera("a"));
    }
}

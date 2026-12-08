package br.calculaeng.backend.controller;

import br.calculaeng.backend.service.BeamService;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.SpyBean;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Comportamento desejado do tratamento de erros.
 *
 * Os testes com @Disabled descrevem o que ainda não funciona. Para cada um:
 * remova o @Disabled, veja o teste falhar, corrija o código.
 * Os testes sem @Disabled passam hoje e devem continuar passando depois.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ExtendWith(OutputCaptureExtension.class)
class GlobalExceptionHandlerTest {

    private static final String DETALHE_INTERNO = "detalhe-interno-que-nao-pode-vazar";
    private static final String VIGA_VALIDA = """
            {"span":{"value":6,"unit":"m"},"load":{"value":10,"unit":"kN/m"}}""";

    @Autowired
    private MockMvc mockMvc;

    // Serviço real; só os testes de falha inesperada trocam o comportamento dele.
    @SpyBean
    private BeamService beamService;

    private ResultActions postJson(String url, String corpo) throws Exception {
        return mockMvc.perform(post(url).contentType(MediaType.APPLICATION_JSON).content(corpo));
    }

    private void simularFalhaInesperada() {
        doThrow(new IllegalStateException(DETALHE_INTERNO)).when(beamService).calculate(any());
    }

    // ----- Desejado, ainda não implementado -----

    @Test
    @Disabled("Pendente: remova o @Disabled, veja falhar e corrija")
    void erroInesperadoResponde500ComMensagemGenerica() throws Exception {
        simularFalhaInesperada();

        String corpo = postJson("/api/templates/beam", VIGA_VALIDA)
                .andExpect(status().isInternalServerError())
                .andReturn().getResponse().getContentAsString();

        assertThat(corpo).isNotBlank().doesNotContain(DETALHE_INTERNO, "IllegalStateException");
    }

    @Test
    @Disabled("Pendente: remova o @Disabled, veja falhar e corrija")
    void erroInesperadoFicaRegistradoNoLog(CapturedOutput saida) throws Exception {
        simularFalhaInesperada();

        postJson("/api/templates/beam", VIGA_VALIDA);

        assertThat(saida.getAll()).contains(" ERROR ", DETALHE_INTERNO);
    }

    @Test
    @Disabled("Pendente: remova o @Disabled, veja falhar e corrija")
    void jsonMalformadoResponde400SemDetalheInterno() throws Exception {
        String corpo = postJson("/api/basico/calcular", "{\"operacao\":")
                .andExpect(status().isBadRequest())
                .andReturn().getResponse().getContentAsString();

        assertThat(corpo).doesNotContain("JSON parse error", "Unexpected end-of-input", "com.fasterxml");
    }

    @Test
    @Disabled("Pendente: remova o @Disabled, veja falhar e corrija")
    void rotaInexistenteResponde404() throws Exception {
        mockMvc.perform(get("/api/nao-existe")).andExpect(status().isNotFound());
    }

    @Test
    @Disabled("Pendente: remova o @Disabled, veja falhar e corrija")
    void metodoErradoResponde405() throws Exception {
        mockMvc.perform(get("/api/basico/calcular")).andExpect(status().isMethodNotAllowed());
    }

    @Test
    @Disabled("Pendente: remova o @Disabled, veja falhar e corrija")
    void contentTypeErradoResponde415() throws Exception {
        mockMvc.perform(post("/api/basico/calcular").contentType(MediaType.TEXT_PLAIN).content("x"))
                .andExpect(status().isUnsupportedMediaType());
    }

    // ----- Proteção: passa hoje e deve continuar passando -----

    /** O frontend mostra ao usuário o que vem em warnings[].message. */
    private void esperaErro400(ResultActions resposta) throws Exception {
        resposta.andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.warnings[0].severity").value("ERROR"))
                .andExpect(jsonPath("$.warnings[0].message").isNotEmpty());
    }

    @Test
    void expressaoDigitadaErradaResponde400() throws Exception {
        esperaErro400(postJson("/api/symbolic", """
                {"task":"derive","expr":"x^(","variable":"x"}"""));
    }

    @Test
    void tarefaSimbolicaDesconhecidaResponde400() throws Exception {
        esperaErro400(postJson("/api/symbolic", """
                {"task":"nao-existe","expr":"x","variable":"x"}"""));
    }

    @Test
    void campoObrigatorioAusenteNaVigaResponde400() throws Exception {
        esperaErro400(postJson("/api/templates/beam", "{}"));
    }

    @Test
    void vaoNegativoNaVigaResponde400() throws Exception {
        esperaErro400(postJson("/api/templates/beam", """
                {"span":{"value":-1,"unit":"m"},"load":{"value":10,"unit":"kN/m"}}"""));
    }

    @Test
    void operacaoCientificaInvalidaResponde400() throws Exception {
        esperaErro400(postJson("/api/cientifico/calcular", """
                {"operacao":"nao-existe","a":1}"""));
    }

    @Test
    void divisaoPorZeroEmComplexosResponde400() throws Exception {
        esperaErro400(postJson("/api/complexos", """
                {"operacao":"div","real1":1,"imag1":1,"real2":0,"imag2":0}"""));
    }
}

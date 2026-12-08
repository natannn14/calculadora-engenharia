package br.calculaeng.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.util.List;

@Data
public class EstatisticaRequest {
    @NotBlank(message = "A operação estatística não pode ser vazia")
    private String operacao;

    // Usado para estatística descritiva (média, mediana, moda, desvio, variância)
    private List<Double> dados;

    // Usado para distribuição normal
    private Double media;
    private Double desvio;
    private Double x;

    // Usado para distribuição binomial, combinação e permutação
    private Integer n;
    private Integer k;
    private Double p;

    // Usado para regressão linear.
    // Sem o @JsonProperty, o getter do Lombok (getXDados) faz o Jackson esperar "xdados".
    @JsonProperty("xDados")
    private List<Double> xDados;
    @JsonProperty("yDados")
    private List<Double> yDados;
}

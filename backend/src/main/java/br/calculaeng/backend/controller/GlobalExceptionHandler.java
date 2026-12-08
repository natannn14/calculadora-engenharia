package br.calculaeng.backend.controller;

import br.calculaeng.backend.dto.EngineResultDto;
import br.calculaeng.backend.dto.EngineWarningDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.util.Collections;

/**
 * Erro do pedido responde 4xx com uma mensagem para o usuário. Falha inesperada responde
 * 500 com mensagem genérica, e o detalhe vai só para o log.
 *
 * A classe base cuida dos erros do próprio Spring (JSON malformado, 404, 405, 415),
 * mantendo o código HTTP correto de cada um.
 */
@ControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    /** Erros esperados, lançados pelos services com uma mensagem própria para o usuário. */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Object> handleIllegalArgumentException(IllegalArgumentException ex) {
        return ResponseEntity.badRequest().body(errorBody(ex.getMessage()));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Object> handleUnexpectedException(Exception ex) {
        log.error("Erro não tratado", ex);
        return ResponseEntity.internalServerError().body(errorBody("Erro interno no servidor. Tente novamente."));
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        String message = ex.getBindingResult().hasFieldErrors()
                ? "Parâmetro inválido ou obrigatório: " + ex.getBindingResult().getFieldError().getField()
                : "Erro de validação nos dados fornecidos.";
        return ResponseEntity.status(status).headers(headers).body(errorBody(message));
    }

    /** Ponto por onde passam os demais erros do Spring: mantém o status e troca o corpo. */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            Exception ex, Object body, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        if (status.is5xxServerError()) {
            log.error("Erro não tratado", ex);
        }
        return ResponseEntity.status(status).headers(headers).body(errorBody(messageFor(status)));
    }

    private static String messageFor(HttpStatusCode status) {
        return switch (HttpStatus.valueOf(status.value())) {
            case BAD_REQUEST -> "Pedido inválido. Confira os dados enviados.";
            case NOT_FOUND -> "Endereço não encontrado.";
            case METHOD_NOT_ALLOWED -> "Método não permitido neste endereço.";
            case UNSUPPORTED_MEDIA_TYPE -> "Formato não suportado. Envie JSON.";
            case SERVICE_UNAVAILABLE -> "O servidor está ocupado com outros cálculos. Tente de novo em instantes.";
            default -> "Não foi possível atender o pedido.";
        };
    }

    private static EngineResultDto errorBody(String message) {
        EngineWarningDto warning = EngineWarningDto.builder()
                .code("ERROR")
                .message(message)
                .severity("ERROR")
                .build();

        return EngineResultDto.builder()
                .result("Erro no cálculo")
                .warnings(Collections.singletonList(warning))
                .build();
    }
}

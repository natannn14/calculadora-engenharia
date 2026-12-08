package br.calculaeng.backend.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.HashMap;
import java.util.Map;
import java.util.function.LongSupplier;

/**
 * Limita quantos cálculos (POST) cada visitante pede por minuto, para que um só
 * não ocupe todos os processos de cálculo. A conta fica na memória: zera quando
 * o servidor reinicia e não é compartilhada entre instâncias.
 */
public class LimiteDePedidos implements HandlerInterceptor {

    private static final Logger log = LoggerFactory.getLogger(LimiteDePedidos.class);
    private static final long JANELA_MS = 60_000;
    private static final int MAXIMO_DE_VISITANTES = 10_000;

    private final int porMinuto;
    private final int proxiesConfiaveis;
    private final LongSupplier relogio;
    private final Map<String, Deque<Long>> pedidos = new HashMap<>();

    public LimiteDePedidos(int porMinuto, int proxiesConfiaveis, LongSupplier relogio) {
        this.porMinuto = porMinuto;
        this.proxiesConfiaveis = proxiesConfiaveis;
        this.relogio = relogio;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws IOException {
        if (porMinuto <= 0 || !"POST".equals(request.getMethod())) {
            return true;
        }
        String visitante = enderecoDe(request);
        long espera = segundosDeEspera(visitante);
        if (espera == 0) {
            return true;
        }
        log.warn("Limite de pedidos atingido | ip={}", visitante);
        response.setStatus(429);
        response.setHeader("Retry-After", String.valueOf(espera));
        response.setContentType("application/json");
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write(
                "{\"erro\":\"Muitos cálculos em pouco tempo. Aguarde " + espera + " segundos e tente de novo.\"}");
        return false;
    }

    /** Zero libera o pedido e o registra; maior que zero é o tempo que falta. */
    synchronized long segundosDeEspera(String visitante) {
        long agora = relogio.getAsLong();
        if (pedidos.size() >= MAXIMO_DE_VISITANTES) {
            pedidos.values().removeIf(fila -> agora - fila.getLast() >= JANELA_MS);
        }
        Deque<Long> fila = pedidos.computeIfAbsent(visitante, chave -> new ArrayDeque<>());
        while (!fila.isEmpty() && agora - fila.getFirst() >= JANELA_MS) {
            fila.removeFirst();
        }
        if (fila.size() >= porMinuto) {
            return Math.max(1, (JANELA_MS - (agora - fila.getFirst()) + 999) / 1000);
        }
        fila.addLast(agora);
        return 0;
    }

    /**
     * O X-Forwarded-For é escrito pelo cliente; só a parte acrescentada pelos
     * proxies da hospedagem (as últimas posições) é confiável.
     */
    private String enderecoDe(HttpServletRequest request) {
        String cabecalho = request.getHeader("X-Forwarded-For");
        if (proxiesConfiaveis > 0 && cabecalho != null) {
            String[] saltos = cabecalho.split(",");
            if (saltos.length >= proxiesConfiaveis) {
                return saltos[saltos.length - proxiesConfiaveis].trim();
            }
        }
        return request.getRemoteAddr();
    }
}

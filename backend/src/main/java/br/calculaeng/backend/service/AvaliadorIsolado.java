package br.calculaeng.backend.service;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.io.BufferedReader;
import java.io.File;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Set;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentLinkedDeque;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.Semaphore;
import java.util.concurrent.TimeUnit;

/**
 * Mantém alguns processos de cálculo (ver {@link ProcessoDeCalculo}) e entrega um comando
 * a cada um. Quem passa do limite de tempo é morto e substituído no pedido seguinte.
 */
class AvaliadorIsolado implements AutoCloseable {

    private static final Duration PARTIDA = Duration.ofSeconds(60);
    private static final Duration ESPERA_POR_VAGA = Duration.ofSeconds(15);

    private final Duration limite;
    private final String memoria;
    private final Semaphore vagas;
    private final ConcurrentLinkedDeque<Trabalhador> ociosos = new ConcurrentLinkedDeque<>();
    private final Set<Trabalhador> todos = ConcurrentHashMap.newKeySet();

    AvaliadorIsolado(int processos, String memoria, Duration limite) {
        this.vagas = new Semaphore(processos, true);
        this.memoria = memoria;
        this.limite = limite;
    }

    String avaliar(String comando) throws InterruptedException {
        reservarVaga();
        Trabalhador trabalhador = null;
        boolean reaproveitar = false;
        try {
            trabalhador = obter();
            String resposta = trabalhador.perguntar(comando, limite);
            if (resposta == null) {
                throw new IllegalArgumentException("Expressão muito complexa ou tempo de cálculo excedido");
            }
            reaproveitar = true;
            if (!resposta.startsWith(ProcessoDeCalculo.OK)) {
                throw new IllegalArgumentException("Expressão inválida. Confira parênteses, operadores e a variável.");
            }
            byte[] bytes = Base64.getDecoder().decode(resposta.substring(ProcessoDeCalculo.OK.length()));
            return new String(bytes, StandardCharsets.UTF_8);
        } finally {
            if (trabalhador != null) {
                if (reaproveitar) ociosos.push(trabalhador);
                else encerrar(trabalhador);
            }
            vagas.release();
        }
    }

    /** Sobe um processo antes do primeiro pedido, para ele não pagar o tempo de partida. */
    void aquecer() throws InterruptedException {
        reservarVaga();
        try {
            ociosos.push(obter());
        } finally {
            vagas.release();
        }
    }

    private void reservarVaga() throws InterruptedException {
        if (!vagas.tryAcquire(ESPERA_POR_VAGA.toMillis(), TimeUnit.MILLISECONDS)) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
        }
    }

    private Trabalhador obter() throws InterruptedException {
        Trabalhador livre;
        while ((livre = ociosos.poll()) != null) {
            if (livre.processo.isAlive()) return livre;
            encerrar(livre);
        }
        Trabalhador novo = new Trabalhador(iniciarProcesso());
        todos.add(novo);
        if (!ProcessoDeCalculo.PRONTO.equals(novo.proximaLinha(PARTIDA))) {
            encerrar(novo);
            throw new IllegalStateException("O processo de cálculo não iniciou");
        }
        return novo;
    }

    private Process iniciarProcesso() {
        List<String> comando = new ArrayList<>(List.of(
                System.getProperty("java.home") + File.separator + "bin" + File.separator + "java",
                "-Xmx" + memoria, "-Xss4m", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1",
                "-cp", System.getProperty("java.class.path")));
        // Dentro do jar do Spring Boot as classes só são encontradas pelo carregador dele.
        var origem = ProcessoDeCalculo.class.getProtectionDomain().getCodeSource().getLocation();
        if ("file".equals(origem.getProtocol())) {
            comando.add(ProcessoDeCalculo.class.getName());
        } else {
            comando.add("-Dloader.main=" + ProcessoDeCalculo.class.getName());
            comando.add("org.springframework.boot.loader.launch.PropertiesLauncher");
        }
        try {
            return new ProcessBuilder(comando).redirectError(ProcessBuilder.Redirect.DISCARD).start();
        } catch (IOException e) {
            throw new IllegalStateException("Não foi possível iniciar o processo de cálculo", e);
        }
    }

    private void encerrar(Trabalhador trabalhador) {
        todos.remove(trabalhador);
        trabalhador.processo.destroyForcibly();
    }

    @Override
    public void close() {
        todos.forEach(this::encerrar);
    }

    private static final class Trabalhador {
        private static final String FIM = "";

        private final Process processo;
        private final PrintStream entrada;
        private final BlockingQueue<String> linhas = new LinkedBlockingQueue<>();

        Trabalhador(Process processo) {
            this.processo = processo;
            this.entrada = new PrintStream(processo.getOutputStream(), true, StandardCharsets.US_ASCII);
            Thread leitor = new Thread(() -> {
                try (var saida = new BufferedReader(
                        new InputStreamReader(processo.getInputStream(), StandardCharsets.US_ASCII))) {
                    saida.lines().forEach(linhas::add);
                } catch (IOException | java.io.UncheckedIOException e) {
                    // processo encerrado: o aviso de fim abaixo cobre o caso
                }
                linhas.add(FIM);
            });
            leitor.setDaemon(true);
            leitor.start();
        }

        /** Devolve null se o processo não responder a tempo ou morrer. */
        String perguntar(String comando, Duration limite) throws InterruptedException {
            entrada.println(Base64.getEncoder().encodeToString(comando.getBytes(StandardCharsets.UTF_8)));
            return proximaLinha(limite);
        }

        String proximaLinha(Duration limite) throws InterruptedException {
            String linha = linhas.poll(limite.toMillis(), TimeUnit.MILLISECONDS);
            return FIM.equals(linha) ? null : linha;
        }
    }
}

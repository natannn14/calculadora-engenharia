package br.calculaeng.backend.service;

import org.matheclipse.core.eval.ExprEvaluator;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.PrintStream;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;

/**
 * Programa que roda o Symja em um processo separado do servidor. Assim um cálculo que
 * passa do tempo pode ser encerrado de verdade: o servidor mata o processo.
 *
 * Protocolo, uma linha por mensagem: entra o comando em Base64; sai "OK resultado"
 * (em Base64) ou "ERRO". A primeira linha de saída é "PRONTO".
 */
public final class ProcessoDeCalculo {

    static final String PRONTO = "PRONTO";
    static final String OK = "OK ";
    static final String ERRO = "ERRO";

    private ProcessoDeCalculo() {
    }

    public static void main(String[] args) throws InterruptedException {
        // A saída padrão é só do protocolo; qualquer outra impressão vai para o erro padrão.
        PrintStream saida = new PrintStream(System.out, true, StandardCharsets.US_ASCII);
        System.setOut(System.err);

        BlockingQueue<String> pedidos = new LinkedBlockingQueue<>();
        Thread leitor = new Thread(() -> ler(pedidos));
        leitor.setDaemon(true);
        leitor.start();

        new ExprEvaluator().eval("D(x^2, x)"); // carrega o Symja antes do primeiro pedido
        saida.println(PRONTO);

        while (true) {
            String comando = new String(Base64.getDecoder().decode(pedidos.take()), StandardCharsets.UTF_8);
            try {
                String resultado = new ExprEvaluator().eval(comando).toString();
                saida.println(OK + Base64.getEncoder().encodeToString(resultado.getBytes(StandardCharsets.UTF_8)));
            } catch (OutOfMemoryError e) {
                Runtime.getRuntime().halt(1);
            } catch (Throwable e) { // inclui StackOverflowError em expressões muito aninhadas
                saida.println(ERRO);
            }
        }
    }

    /** Fica em outra thread para encerrar o processo se o servidor sair no meio de um cálculo. */
    private static void ler(BlockingQueue<String> pedidos) {
        try (var entrada = new BufferedReader(new InputStreamReader(System.in, StandardCharsets.US_ASCII))) {
            String linha;
            while ((linha = entrada.readLine()) != null) {
                pedidos.add(linha);
            }
        } catch (IOException e) {
            // sem entrada não há o que fazer: cai no encerramento abaixo
        }
        Runtime.getRuntime().halt(0);
    }
}

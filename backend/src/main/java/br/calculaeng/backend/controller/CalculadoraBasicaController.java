package br.calculaeng.backend.controller;

import br.calculaeng.backend.dto.CalculadoraBasicaRequest;
import br.calculaeng.backend.service.CalculadoraBasicaService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/basico")
public class CalculadoraBasicaController {

    @Autowired
    private CalculadoraBasicaService service;

    @PostMapping("/calcular")
    public ResponseEntity<?> calcular(@Valid @RequestBody CalculadoraBasicaRequest req) {
        try {
            String operacao = req.getOperacao();
            double a = exigirValor(req.getA(), "A");
            
            // operations with 1 argument
            if ("raizQuadrada".equals(operacao)) return ok(service.raizQuadrada(a));
            if ("fatorial".equals(operacao)) {
                if (a != Math.floor(a)) throw new ArithmeticException("Fatorial exige um número inteiro");
                return ResponseEntity.ok(Map.of("resultado", service.fatorial((int) a)));
            }
            if ("inverso".equals(operacao)) return ok(service.inverso(a));
            if ("absoluto".equals(operacao)) return ok(service.absoluto(a));

            double b = exigirValor(req.getB(), "B");
            switch (operacao) {
                case "somar": return ok(service.somar(a, b));
                case "subtrair": return ok(service.subtrair(a, b));
                case "multiplicar": return ok(service.multiplicar(a, b));
                case "dividir": return ok(service.dividir(a, b));
                case "porcentagem": return ok(service.porcentagem(a, b));
                case "raizNesima": return ok(service.raizNesima(a, b));
                case "potencia": return ok(service.potencia(a, b));
                case "modulo": return ok(service.modulo(a, b));
                default: return ResponseEntity.badRequest().body(Map.of("erro", "Operação inválida"));
            }
        } catch (ArithmeticException e) {
            // Só erros esperados de cálculo; as mensagens vêm do próprio serviço.
            return ResponseEntity.badRequest().body(Map.of("erro", e.getMessage()));
        }
    }

    private static double exigirValor(Double valor, String nome) {
        if (valor == null) throw new ArithmeticException("Informe o valor " + nome);
        return valor;
    }

    private ResponseEntity<Map<String, Double>> ok(double resultado) {
        if (!Double.isFinite(resultado)) {
            throw new ArithmeticException("O resultado não é um número finito. Confira os valores informados.");
        }
        return ResponseEntity.ok(Map.of("resultado", resultado));
    }
}

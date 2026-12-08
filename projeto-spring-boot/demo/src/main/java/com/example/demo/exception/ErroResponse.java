package main.java.com.example.demo.exception;

import java.util.Map;

public record ErroResponse(String mensagem, Map<String, String> campos) {

    public static ErroResponse of(String mensagem) {
        return new ErroResponse(mensagem, Map.of());
    }
}


package com.example.demo.controller;

import com.example.demo.dto.MovimentacaoRequest;
import com.example.demo.model.Movimentacao;
import com.example.demo.service.MovimentacaoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/movimentacoes")
public class MovimentacaoController {

    private final MovimentacaoService service;

    public MovimentacaoController(MovimentacaoService service) {
        this.service = service;
    }

       @PostMapping
    public ResponseEntity<Movimentacao> registrar(@Valid @RequestBody MovimentacaoRequest request,
                                                  Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.registrar(request.produtoId(), request.tipo(),
                        request.quantidade(), auth.getName()));
    }

    @GetMapping
    public List<Movimentacao> historico() {
        return service.listar();
    }
}
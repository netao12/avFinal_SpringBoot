
package com.example.demo.controller;

import com.example.demo.dto.UsuarioRequest;
import com.example.demo.model.Usuario;
import com.example.demo.service.UsuarioService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService service;

    public UsuarioController(UsuarioService service) {
        this.service = service;
    }

    @PostMapping
public ResponseEntity<Usuario> cadastrar(@Valid @RequestBody UsuarioRequest request) {
    return ResponseEntity.status(HttpStatus.CREATED)
            .body(service.cadastrar(request.nome(), request.login(), request.senha()));
}

    @GetMapping("/me")
    public ResponseEntity<Usuario> logado(Authentication auth) {
        return ResponseEntity.ok(service.buscarPorLogin(auth.getName()));
    }
}
package com.example.demo.service;

import com.example.demo.exception.RecursoNaoEncontradoException;
import com.example.demo.model.Categoria;
import com.example.demo.repository.CategoriaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class CategoriaService {

    private final CategoriaRepository repository;

    public CategoriaService(CategoriaRepository repository) {
        this.repository = repository;
    }

    public List<Categoria> listar(String nome) {
    if (nome == null || nome.isBlank()) {
        return repository.findAll();
    }
    return repository.findAll().stream()
            .filter(c -> c.getNome().toLowerCase().contains(nome.toLowerCase()))
            .toList();
}

    public Categoria buscar(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Categoria não encontrada"));
    }

    @Transactional
    public Categoria criar(String nome, String descricao) {
        Categoria categoria = new Categoria();
        categoria.setNome(nome);
        categoria.setDescricao(descricao);
        return repository.save(categoria);
    }

    @Transactional
    public Categoria atualizar(Long id, String nome, String descricao) {
        Categoria categoria = buscar(id);
        categoria.setNome(nome);
        categoria.setDescricao(descricao);
        return repository.save(categoria);
    }

    @Transactional
    public void excluir(Long id) {
        repository.delete(buscar(id));
    }
}
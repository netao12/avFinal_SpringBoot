package com.example.demo.service;

import com.example.demo.exception.RegraNegocioException;
import com.example.demo.model.Movimentacao;
import com.example.demo.model.Produto;
import com.example.demo.repository.MovimentacaoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class MovimentacaoService {

    private final MovimentacaoRepository repository;
    private final ProdutoService produtoService;
    private final UsuarioService usuarioService;

    public MovimentacaoService(MovimentacaoRepository repository,
                               ProdutoService produtoService,
                               UsuarioService usuarioService) {
        this.repository = repository;
        this.produtoService = produtoService;
        this.usuarioService = usuarioService;
    }

    public List<Movimentacao> listar() {
        return repository.findAllByOrderByDataHoraDesc();
    }

    @Transactional
    public Movimentacao registrar(Long idProduto, String tipo, Integer quantidade,
                                  String loginUsuario) {
        if (quantidade == null || quantidade <= 0) {
            throw new RegraNegocioException("A quantidade deve ser maior que zero");
        }

        Produto produto = produtoService.buscar(idProduto);

        if ("ENTRADA".equalsIgnoreCase(tipo)) {
            produto.setQuantidade(produto.getQuantidade() + quantidade);
        } else if ("SAIDA".equalsIgnoreCase(tipo)) {
            if (quantidade > produto.getQuantidade()) {
                throw new RegraNegocioException("Estoque insuficiente");
            }
            produto.setQuantidade(produto.getQuantidade() - quantidade);
        } else {
            throw new RegraNegocioException("Tipo deve ser ENTRADA ou SAIDA");
        }

        Movimentacao movimentacao = new Movimentacao();
        movimentacao.setTipo(tipo.toUpperCase());
        movimentacao.setQuantidade(quantidade);
        movimentacao.setProduto(produto);
        movimentacao.setUsuario(usuarioService.buscarPorLogin(loginUsuario));
        return repository.save(movimentacao);
    }
}
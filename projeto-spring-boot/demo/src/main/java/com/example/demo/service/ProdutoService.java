package com.example.demo.service;

import com.example.demo.exception.RecursoNaoEncontradoException;
import com.example.demo.exception.RegraNegocioException;
import com.example.demo.model.Produto;
import com.example.demo.repository.MovimentacaoRepository;
import com.example.demo.repository.ProdutoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class ProdutoService {

    private final ProdutoRepository repository;
    private final CategoriaService categoriaService;
    private final UsuarioService usuarioService;
    private final MovimentacaoRepository movimentacaoRepository;

    public ProdutoService(ProdutoRepository repository,
                          CategoriaService categoriaService,
                          UsuarioService usuarioService,
                          MovimentacaoRepository movimentacaoRepository) {
        this.repository = repository;
        this.categoriaService = categoriaService;
        this.usuarioService = usuarioService;
        this.movimentacaoRepository = movimentacaoRepository;
    }

    public List<Produto> listar(String nome) {
        if (nome == null || nome.isBlank()) {
            return repository.findAll();
        }
        return repository.findByNomeContainingIgnoreCase(nome.trim());
    }

    public Produto buscar(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto não encontrado"));
    }

    @Transactional
    public Produto criar(String nome, Integer quantidade, BigDecimal preco,
                         Long idCategoria, String loginUsuario) {
        Produto produto = new Produto();
        produto.setNome(nome);
        produto.setQuantidade(quantidade);
        produto.setPreco(preco);
        produto.setCategoria(categoriaService.buscar(idCategoria));
        produto.setUsuario(usuarioService.buscarPorLogin(loginUsuario));
        return repository.save(produto);
    }

    // A quantidade só muda por movimentação, para o histórico ficar correto
    @Transactional
    public Produto atualizar(Long id, String nome, BigDecimal preco, Long idCategoria) {
        Produto produto = buscar(id);
        produto.setNome(nome);
        produto.setPreco(preco);
        produto.setCategoria(categoriaService.buscar(idCategoria));
        return repository.save(produto);
    }

    @Transactional
    public void excluir(Long id) {
        Produto produto = buscar(id);
        if (movimentacaoRepository.existsByProdutoId(id)) {
            throw new RegraNegocioException("Não é possível excluir um produto que possui movimentações registradas");
        }
        repository.delete(produto);
    }
}
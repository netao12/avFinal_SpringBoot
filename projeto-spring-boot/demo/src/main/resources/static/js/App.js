const API = {
    usuarios: '/api/usuarios',
    categorias: '/api/categorias',
    produtos: '/api/produtos',
    movimentacoes: '/api/movimentacoes'
};

function mostrarAlerta(mensagem, tipo = 'success') {
    const box = document.getElementById('alert-box');
    if (!box) return;
    box.textContent = mensagem;
    box.className = `alert show ${tipo === 'success' ? 'alert-success' : 'alert-error'}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function apiFetch(url, options = {}) {
    const config = {
        credentials: 'same-origin',
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        },
        ...options
    };

    const response = await fetch(url, config);

    if (response.status === 401 || response.status === 403) {
        if (!window.location.pathname.endsWith('login.html') && !window.location.pathname.endsWith('cadastro.html')) {
            window.location.href = '/login.html';
        }
        throw new Error('Acesso não autorizado. Faça login novamente.');
    }

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
        ? await response.json()
        : await response.text();

    if (!response.ok) {
        let msg = 'Erro ao processar a solicitação.';
        if (typeof data === 'object' && data !== null) {
            if (data.campos && Object.keys(data.campos).length > 0) {
                msg = Object.values(data.campos).join(' | ');
            } else {
                msg = data.mensagem || data.message || data.erro || data.error || JSON.stringify(data);
            }
        } else if (data) {
            msg = data;
        }
        throw new Error(msg);
    }

    return data;
}

function formatarMoeda(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatarDataHora(isoString) {
    if (!isoString) return '-';
    const data = new Date(isoString);
    return isNaN(data) ? isoString : data.toLocaleString('pt-BR');
}

document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;

    if (path.endsWith('login.html')) {
        const params = new URLSearchParams(window.location.search);
        if (params.has('error')) {
            mostrarAlerta('Login ou senha inválidos.', 'error');
        } else if (params.has('logout')) {
            mostrarAlerta('Sessão encerrada com sucesso.', 'success');
        } else if (params.has('cadastrado')) {
            mostrarAlerta('Usuário cadastrado com sucesso! Faça seu login.', 'success');
        }
    }

    const formCadastroUsuario = document.getElementById('form-cadastro-usuario');
    if (formCadastroUsuario) {
        formCadastroUsuario.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                nome: document.getElementById('nome').value.trim(),
                login: document.getElementById('login').value.trim(),
                senha: document.getElementById('senha').value
            };
            try {
                await apiFetch(API.usuarios, {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });
                window.location.href = '/login.html?cadastrado=true';
            } catch (err) {
                mostrarAlerta(err.message, 'error');
            }
        });
    }

    if (document.getElementById('total-categorias')) {
        carregarDashboard();
    }

    if (document.getElementById('form-categoria')) {
        inicializarCategorias();
    }

    if (document.getElementById('form-produto')) {
        inicializarProdutos();
    }

    if (document.getElementById('form-movimentacao')) {
        inicializarMovimentacoes();
    }

    if (document.getElementById('tabela-historico')) {
        inicializarHistorico();
    }
});

async function carregarDashboard() {
    try {
        const [cats, prods, movs] = await Promise.all([
            apiFetch(API.categorias),
            apiFetch(API.produtos),
            apiFetch(API.movimentacoes)
        ]);
        document.getElementById('total-categorias').textContent = cats.length;
        document.getElementById('total-produtos').textContent = prods.length;
        document.getElementById('total-movimentacoes').textContent = movs.length;
    } catch (err) {
        mostrarAlerta(err.message, 'error');
    }
}

let listaCategorias = [];

function inicializarCategorias() {
    carregarCategorias();

    const form = document.getElementById('form-categoria');
    const btnCancelar = document.getElementById('btn-cancelar-categoria');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('categoria-id').value;
        const payload = {
            nome: document.getElementById('categoria-nome').value.trim(),
            descricao: document.getElementById('categoria-descricao').value.trim()
        };

        try {
            if (id) {
                await apiFetch(`${API.categorias}/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
                mostrarAlerta('Categoria atualizada com sucesso!');
            } else {
                await apiFetch(API.categorias, { method: 'POST', body: JSON.stringify(payload) });
                mostrarAlerta('Categoria cadastrada com sucesso!');
            }
            resetarFormCategoria();
            await carregarCategorias();
        } catch (err) {
            mostrarAlerta(err.message, 'error');
        }
    });

    btnCancelar.addEventListener('click', resetarFormCategoria);

    document.getElementById('btn-buscar-categoria').addEventListener('click', async () => {
        const termo = document.getElementById('busca-categoria').value.trim();
        try {
            const url = termo ? `${API.categorias}?nome=${encodeURIComponent(termo)}` : API.categorias;
            const filtradas = await apiFetch(url);
            renderizarCategorias(filtradas);
        } catch (err) {
            mostrarAlerta(err.message, 'error');
        }
    });

    document.getElementById('btn-limpar-categoria').addEventListener('click', async () => {
        document.getElementById('busca-categoria').value = '';
        await carregarCategorias();
    });
}

async function carregarCategorias() {
    try {
        listaCategorias = await apiFetch(API.categorias);
        renderizarCategorias(listaCategorias);
    } catch (err) {
        mostrarAlerta(err.message, 'error');
    }
}

function renderizarCategorias(categorias) {
    const tbody = document.getElementById('tabela-categorias');
    tbody.innerHTML = '';
    categorias.forEach(c => {
        const id = c.idCategoria ?? c.id;
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${id}</td>
            <td>${c.nome}</td>
            <td>${c.descricao || '-'}</td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="editarCategoria(${id})">Editar</button>
                <button class="btn btn-danger btn-sm" onclick="excluirCategoria(${id})">Excluir</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function editarCategoria(id) {
    const cat = listaCategorias.find(c => (c.idCategoria ?? c.id) === id);
    if (!cat) return;
    document.getElementById('categoria-id').value = id;
    document.getElementById('categoria-nome').value = cat.nome;
    document.getElementById('categoria-descricao').value = cat.descricao || '';
    document.getElementById('titulo-form-categoria').textContent = `Editar Categoria #${id}`;
    document.getElementById('btn-cancelar-categoria').style.display = 'inline-block';
}

function resetarFormCategoria() {
    document.getElementById('form-categoria').reset();
    document.getElementById('categoria-id').value = '';
    document.getElementById('titulo-form-categoria').textContent = 'Nova Categoria';
    document.getElementById('btn-cancelar-categoria').style.display = 'none';
}

async function excluirCategoria(id) {
    if (!confirm('Deseja realmente excluir esta categoria?')) return;
    try {
        await apiFetch(`${API.categorias}/${id}`, { method: 'DELETE' });
        mostrarAlerta('Categoria excluída com sucesso!');
        await carregarCategorias();
    } catch (err) {
        mostrarAlerta(err.message, 'error');
    }
}

let listaProdutos = [];

async function inicializarProdutos() {
    await preencherSelectCategorias();
    await carregarProdutos();

    const form = document.getElementById('form-produto');
    const btnCancelar = document.getElementById('btn-cancelar-produto');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('produto-id').value;
        const payload = {
            nome: document.getElementById('produto-nome').value.trim(),
            quantidade: parseInt(document.getElementById('produto-quantidade').value, 10),
            preco: parseFloat(document.getElementById('produto-preco').value),
            categoriaId: parseInt(document.getElementById('produto-categoria').value, 10)
        };

        try {
            if (id) {
                await apiFetch(`${API.produtos}/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
                mostrarAlerta('Produto atualizado com sucesso!');
            } else {
                await apiFetch(API.produtos, { method: 'POST', body: JSON.stringify(payload) });
                mostrarAlerta('Produto cadastrado com sucesso!');
            }
            resetarFormProduto();
            await carregarProdutos();
        } catch (err) {
            mostrarAlerta(err.message, 'error');
        }
    });

    btnCancelar.addEventListener('click', resetarFormProduto);

    document.getElementById('btn-buscar-produto').addEventListener('click', async () => {
        const termo = document.getElementById('busca-produto').value.trim();
        try {
            const url = termo ? `${API.produtos}?nome=${encodeURIComponent(termo)}` : API.produtos;
            const filtrados = await apiFetch(url);
            renderizarProdutos(filtrados);
        } catch (err) {
            mostrarAlerta(err.message, 'error');
        }
    });

    document.getElementById('btn-limpar-produto').addEventListener('click', async () => {
        document.getElementById('busca-produto').value = '';
        await carregarProdutos();
    });
}

async function preencherSelectCategorias() {
    try {
        const cats = await apiFetch(API.categorias);
        const select = document.getElementById('produto-categoria');
        select.innerHTML = '<option value="">Selecione uma categoria...</option>';
        cats.forEach(c => {
            const id = c.idCategoria ?? c.id;
            select.innerHTML += `<option value="${id}">${c.nome}</option>`;
        });
    } catch (err) {
        mostrarAlerta('Erro ao carregar categorias: ' + err.message, 'error');
    }
}

async function carregarProdutos() {
    try {
        listaProdutos = await apiFetch(API.produtos);
        renderizarProdutos(listaProdutos);
    } catch (err) {
        mostrarAlerta(err.message, 'error');
    }
}

function renderizarProdutos(produtos) {
    const tbody = document.getElementById('tabela-produtos');
    tbody.innerHTML = '';
    produtos.forEach(p => {
        const id = p.idProduto ?? p.id;
        const nomeCat = p.categoria?.nome || p.nomeCategoria || '-';
        const nomeUser = p.usuario?.nome || p.nomeUsuario || '-';
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${id}</td>
            <td>${p.nome}</td>
            <td>${nomeCat}</td>
            <td>${p.quantidade}</td>
            <td>${formatarMoeda(p.preco)}</td>
            <td>${nomeUser}</td>
            <td>
                <button class="btn btn-primary btn-sm" onclick="editarProduto(${id})">Editar</button>
                <button class="btn btn-danger btn-sm" onclick="excluirProduto(${id})">Excluir</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function editarProduto(id) {
    const prod = listaProdutos.find(p => (p.idProduto ?? p.id) === id);
    if (!prod) return;
    document.getElementById('produto-id').value = id;
    document.getElementById('produto-nome').value = prod.nome;
    const inputQtd = document.getElementById('produto-quantidade');
    inputQtd.value = prod.quantidade;
    inputQtd.disabled = true;
    document.getElementById('produto-preco').value = prod.preco;
    document.getElementById('produto-categoria').value = prod.categoria?.id ?? prod.categoria?.idCategoria ?? prod.categoriaId ?? '';
    document.getElementById('titulo-form-produto').textContent = `Editar Produto #${id}`;
    document.getElementById('btn-cancelar-produto').style.display = 'inline-block';
}

function resetarFormProduto() {
    document.getElementById('form-produto').reset();
    document.getElementById('produto-id').value = '';
    document.getElementById('produto-quantidade').disabled = false;
    document.getElementById('titulo-form-produto').textContent = 'Novo Produto';
    document.getElementById('btn-cancelar-produto').style.display = 'none';
}

async function excluirProduto(id) {
    if (!confirm('Deseja realmente excluir este produto?')) return;
    try {
        await apiFetch(`${API.produtos}/${id}`, { method: 'DELETE' });
        mostrarAlerta('Produto excluído com sucesso!');
        await carregarProdutos();
    } catch (err) {
        mostrarAlerta(err.message, 'error');
    }
}

async function inicializarMovimentacoes() {
    await atualizarTelaMovimentacoes();

    document.getElementById('form-movimentacao').addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            produtoId: parseInt(document.getElementById('mov-produto').value, 10),
            tipo: document.getElementById('mov-tipo').value,
            quantidade: parseInt(document.getElementById('mov-quantidade').value, 10)
        };

        try {
            await apiFetch(API.movimentacoes, {
                method: 'POST',
                body: JSON.stringify(payload)
            });
            mostrarAlerta('Movimentação registrada e estoque atualizado com sucesso!');
            document.getElementById('form-movimentacao').reset();
            await atualizarTelaMovimentacoes();
        } catch (err) {
            mostrarAlerta(err.message, 'error');
        }
    });
}

async function atualizarTelaMovimentacoes() {
    try {
        const produtos = await apiFetch(API.produtos);
        const select = document.getElementById('mov-produto');
        const tbody = document.getElementById('tabela-saldo-produtos');

        select.innerHTML = '<option value="">Selecione um produto...</option>';
        tbody.innerHTML = '';

        produtos.forEach(p => {
            const id = p.idProduto ?? p.id;
            const nomeCat = p.categoria?.nome || p.nomeCategoria || '-';
            select.innerHTML += `<option value="${id}">${p.nome} (Saldo atual: ${p.quantidade})</option>`;
            tbody.innerHTML += `
                <tr>
                    <td>${id}</td>
                    <td>${p.nome}</td>
                    <td>${nomeCat}</td>
                    <td><strong>${p.quantidade}</strong></td>
                </tr>
            `;
        });
    } catch (err) {
        mostrarAlerta(err.message, 'error');
    }
}

let listaHistorico = [];

async function inicializarHistorico() {
    try {
        listaHistorico = await apiFetch(API.movimentacoes);
        renderizarHistorico(listaHistorico);
    } catch (err) {
        mostrarAlerta(err.message, 'error');
    }

    const inputProd = document.getElementById('filtro-historico-produto');
    const selectTipo = document.getElementById('filtro-historico-tipo');

    const aplicarFiltros = () => {
        const termo = inputProd.value.trim().toLowerCase();
        const tipo = selectTipo.value;
        const filtrados = listaHistorico.filter(m => {
            const nomeProd = (m.produto?.nome || m.nomeProduto || '').toLowerCase();
            const matchProd = nomeProd.includes(termo);
            const matchTipo = !tipo || m.tipo === tipo;
            return matchProd && matchTipo;
        });
        renderizarHistorico(filtrados);
    };

    inputProd.addEventListener('input', aplicarFiltros);
    selectTipo.addEventListener('change', aplicarFiltros);
}

function renderizarHistorico(movimentacoes) {
    const tbody = document.getElementById('tabela-historico');
    tbody.innerHTML = '';

    movimentacoes.forEach(m => {
        const id = m.idMovimentacao ?? m.id;
        const nomeProd = m.produto?.nome || m.nomeProduto || '-';
        const nomeUser = m.usuario?.nome || m.nomeUsuario || '-';
        const badgeClass = m.tipo === 'ENTRADA' ? 'badge-entrada' : 'badge-saida';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${id}</td>
            <td>${formatarDataHora(m.dataHora)}</td>
            <td>${nomeProd}</td>
            <td><span class="badge ${badgeClass}">${m.tipo}</span></td>
            <td>${m.quantidade}</td>
            <td>${nomeUser}</td>
        `;
        tbody.appendChild(tr);
    });
}
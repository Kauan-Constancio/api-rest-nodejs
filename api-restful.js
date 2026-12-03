const http = require('node:http');

// Os produtos ficam na memória enquanto o servidor está ligado.
let produtos = [{ id: 1, nome: 'Teclado', preco: 80 }];
let proximoId = 2;

// Lê o JSON enviado pelo cliente.
async function lerDados(req) {
    let texto = '';
    for await (const parte of req) {
        texto += parte;
    }
    return JSON.parse(texto || '{}');
}

function valido(dados) {
    return dados && typeof dados.nome === 'string' &&
        dados.nome.trim() !== '' && typeof dados.preco === 'number' &&
        Number.isFinite(dados.preco) && dados.preco >= 0;
}

// Aqui, o status HTTP informa o resultado da operação.
function responder(res, status, dados, headers = {}) {
    res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        ...headers
    });
    res.end(status === 204 ? undefined : JSON.stringify(dados));
}

// Links mostram onde consultar, atualizar ou excluir o produto.
function representar(produto) {
    const endereco = '/produtos/' + produto.id;
    return {
        ...produto,
        links: {
            self: endereco,
            colecao: '/produtos',
            atualizar: { href: endereco, method: 'PUT' },
            excluir: { href: endereco, method: 'DELETE' }
        }
    };
}

http.createServer(async (req, res) => {
    const rota = new URL(req.url, 'http://localhost').pathname;
    try {
        // GET /produtos: lista todos os produtos.
        if (req.method === 'GET' && rota === '/produtos') {
            return responder(res, 200, produtos.map(representar));
        }

        // POST /produtos: cria um produto e retorna seu endereço.
        if (req.method === 'POST' && rota === '/produtos') {
            const dados = await lerDados(req);
            if (!valido(dados)) return responder(res, 400, { erro: 'Dados inválidos' });
            const novo = { id: proximoId++, nome: dados.nome, preco: dados.preco };
            produtos.push(novo);
            return responder(res, 201, representar(novo), {
                Location: '/produtos/' + novo.id
            });
        }

        // O ID vem da URL, por exemplo /produtos/1.
        const partes = rota.match(/^\/produtos\/(\d+)$/);
        if (!partes) return responder(res, 404, { erro: 'Rota não encontrada' });
        const id = Number(partes[1]);
        const produto = produtos.find(p => p.id === id);
        if (!produto) return responder(res, 404, { erro: 'Produto não encontrado' });

        // GET /produtos/1: consulta um produto.
        if (req.method === 'GET') {
            return responder(res, 200, representar(produto));
        }

        // PUT /produtos/1: substitui os dados do produto.
        if (req.method === 'PUT') {
            const dados = await lerDados(req);
            if (!valido(dados)) return responder(res, 400, { erro: 'Dados inválidos' });
            produto.nome = dados.nome;
            produto.preco = dados.preco;
            return responder(res, 200, representar(produto));
        }

        // DELETE /produtos/1: exclui e retorna 204, sem corpo.
        if (req.method === 'DELETE') {
            produtos = produtos.filter(p => p.id !== id);
            return responder(res, 204);
        }

        responder(res, 405, { erro: 'Método não permitido' }, { Allow: 'GET, PUT, DELETE' });
    } catch {
        responder(res, 400, { erro: 'Requisição inválida' });
    }
}).listen(3001, '127.0.0.1', () => {
    console.log('API RESTful: http://localhost:3001');
});

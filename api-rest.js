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

// Neste exemplo, o nome da rota indica a ação.
// A resposta usa sempre o status 200, até quando ocorre um erro.
function responder(res, dados) {
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(dados));
}

http.createServer(async (req, res) => {
    const rota = new URL(req.url, 'http://localhost').pathname;
    try {
        // GET: mostra a lista de produtos.
        if (req.method === 'GET' && rota === '/listarProdutos') {
            return responder(res, produtos);
        }

        if (req.method === 'POST') {
            const dados = await lerDados(req);

            // POST: cadastra um produto.
            if (rota === '/cadastrarProduto') {
                if (!valido(dados)) return responder(res, { erro: 'Dados inválidos' });
                const novo = { id: proximoId++, nome: dados.nome, preco: dados.preco };
                produtos.push(novo);
                return responder(res, novo);
            }

            // O ID é enviado no corpo da requisição.
            const produto = produtos.find(p => p.id === dados?.id);
            if (!produto) return responder(res, { erro: 'Produto não encontrado' });

            // POST também é usado para atualizar e excluir.
            if (rota === '/atualizarProduto') {
                if (!valido(dados)) return responder(res, { erro: 'Dados inválidos' });
                produto.nome = dados.nome;
                produto.preco = dados.preco;
                return responder(res, produto);
            }
            if (rota === '/excluirProduto') {
                produtos = produtos.filter(p => p.id !== produto.id);
                return responder(res, { mensagem: 'Produto excluído' });
            }
        }
        responder(res, { erro: 'Rota não encontrada' });
    } catch {
        responder(res, { erro: 'Requisição inválida' });
    }
}).listen(3000, '127.0.0.1', () => {
    console.log('API básica: http://localhost:3000');
});

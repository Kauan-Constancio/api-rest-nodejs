const http = require('node:http');
module.exports = function iniciar(restful) {
  const porta = restful ? 3001 : 3000;
  let produtos = [{id: 1, nome: 'Teclado', preco: 80}];
  let proximoId = 2;
  const representar = p => restful ? {...p, links: {self: `/produtos/${p.id}`, colecao: '/produtos', atualizar: {href: `/produtos/${p.id}`, method: 'PUT'}, excluir: {href: `/produtos/${p.id}`, method: 'DELETE'}}} : p;
  http.createServer(async (req, res) => {
    const responder = (status, dados, headers = {}) => {
      res.writeHead(restful ? status : 200, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers});
      res.end(status === 204 && restful ? undefined : JSON.stringify(dados));
    };
    try {
      const rota = new URL(req.url, 'http://localhost').pathname;
      const metodo = req.method;
      let corpo = {};
      if (['POST', 'PUT'].includes(metodo)) {
        let texto = '';
        for await (const parte of req) texto += parte;
        corpo = JSON.parse(texto || '{}');
        if (!corpo || typeof corpo !== 'object' || Array.isArray(corpo)) return responder(400, {erro: 'JSON inválido'});
      }
      const match = rota.match(/^\/produtos\/(\d+)$/);
      const id = restful ? Number(match?.[1]) : corpo.id;
      const item = produtos.find(p => p.id === id);
      const listar = metodo === 'GET' && rota === (restful ? '/produtos' : '/listarProdutos');
      const criar = metodo === 'POST' && rota === (restful ? '/produtos' : '/cadastrarProduto');
      const atualizar = restful ? metodo === 'PUT' && match : metodo === 'POST' && rota === '/atualizarProduto';
      const excluir = restful ? metodo === 'DELETE' && match : metodo === 'POST' && rota === '/excluirProduto';
      if (listar) return responder(200, produtos.map(representar));
      if (restful && metodo === 'GET' && match) return item ? responder(200, representar(item)) : responder(404, {erro: 'Produto não encontrado'});
      if (criar || atualizar) {
        if (atualizar && !item) return responder(404, {erro: 'Produto não encontrado'});
        if (typeof corpo.nome !== 'string' || !corpo.nome.trim() || typeof corpo.preco !== 'number' || !Number.isFinite(corpo.preco) || corpo.preco < 0) return responder(400, {erro: 'Informe nome e preço válidos'});
        if (criar) {
          const novo = {id: proximoId++, nome: corpo.nome, preco: corpo.preco};
          produtos.push(novo);
          return responder(201, representar(novo), restful ? {Location: `/produtos/${novo.id}`} : {});
        }
        Object.assign(item, {nome: corpo.nome, preco: corpo.preco});
        return responder(200, representar(item));
      }
      if (excluir) {
        if (!item) return responder(404, {erro: 'Produto não encontrado'});
        produtos = produtos.filter(p => p.id !== id);
        return responder(204, {mensagem: 'Produto excluído'});
      }
      return responder(404, {erro: 'Rota não encontrada'});
    } catch (erro) { return responder(400, {erro: 'Requisição inválida'}); }
  }).listen(porta, '127.0.0.1', () => console.log(`Servidor em http://localhost:${porta}`));
};

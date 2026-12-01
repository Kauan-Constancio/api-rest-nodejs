# API REST x API RESTful em Node.js
Exemplos acadêmicos de cadastro de produtos. O primeiro é uma API HTTP orientada a ações, inspirada em REST; o segundo demonstra princípios RESTful, sem pretender implementar todas as restrições em produção.

## Como executar
Instale Node.js 18 ou superior. Não há dependências externas. Abra dois terminais na pasta:

```sh
node api-rest.js
node api-restful.js
```

## Testes (curl no Bash ou Git Bash)

API básica, porta 3000:
```sh
curl http://localhost:3000/listarProdutos
curl -X POST http://localhost:3000/cadastrarProduto -H 'Content-Type: application/json' -d '{"nome":"Mouse","preco":50}'
curl -X POST http://localhost:3000/atualizarProduto -H 'Content-Type: application/json' -d '{"id":1,"nome":"Teclado USB","preco":90}'
curl -X POST http://localhost:3000/excluirProduto -H 'Content-Type: application/json' -d '{"id":1}'
```

API orientada a recursos, porta 3001:
```sh
curl -i http://localhost:3001/produtos
curl -i http://localhost:3001/produtos/1
curl -i -X POST http://localhost:3001/produtos -H 'Content-Type: application/json' -d '{"nome":"Mouse","preco":50}'
curl -i -X PUT http://localhost:3001/produtos/1 -H 'Content-Type: application/json' -d '{"nome":"Teclado USB","preco":90}'
curl -i -X DELETE http://localhost:3001/produtos/1
curl -i http://localhost:3001/produtos/1
```
Os dados ficam em memória. Reiniciar o servidor restaura a lista inicial. Os exemplos não possuem autenticação ou banco de dados e devem ser usados localmente para estudo. Os links demonstram hipermídia de forma simplificada.

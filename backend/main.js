// Importando o elemento express para o arquivo main.js
import express from 'express'

// Criando um objeto do express
const app = express()

const pertences = [
    {nome: "Oculos"}, 
    {nome: "Fone"}
]

app.use(express.static("public"))
app.use(express.json())

// Registrando uma Rota /livros
// GET -> Obter algo
app.get('/pertences', obtem_pertences)
app.post('/pertences', cadastra_pertences)

//Requisição -> {"nome": "XPTO"} (corpo da requisição) -> body
function cadastra_pertences(req, res) {
    const n = req.body.nome
    pertences.push({nome: n})

    return res.status(201).json({mensagem: "Objeto adicionado com sucesso"})

}

//req -> Objeto da requisição
// res -> Objeto da resposta
function obtem_pertences(req, res) {
    return res.json(pertences)
}

// Liberando a porta 9000 do meu computador
app.listen(9000, () => console.log("Executando na porta 9000..."))
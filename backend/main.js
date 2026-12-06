// Importando o Express
import express from 'express'

// Importando a conexão com o banco de dados
import { dbPromise } from './database/db.js'

// Criando o objeto do Express
const app = express()

// Disponibilizando os arquivos do front-end
app.use(express.static("public"))

// Permitindo o recebimento de dados em JSON
app.use(express.json())

// Registrando a rota de consulta de pertences
app.get('/pertences', obtem_pertences)

// Função responsável por consultar os pertences
async function obtem_pertences(req, res) {
    // Aguardando a conexão com o banco
    const db = await dbPromise

    // Consultando todos os pertences cadastrados
    const resultado = await db.all("SELECT * FROM pertences")

    // Retornando os dados em JSON
    return res.json(resultado)
}

// Iniciando o servidor na porta 9000
app.listen(9000, () => console.log("Executando na porta 9000..."))
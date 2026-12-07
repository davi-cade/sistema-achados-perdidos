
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

// Registrando as rotas do sistema
app.get('/feed', obtem_feed)
app.get('/pertences', obtem_pertences)
app.post('/pertences', cadastra_pertences)
app.get('/pertences/:id', obtem_pertence)
app.put('/pertences/:id', atualiza_status)
app.post('/login', realiza_login)
app.get('/meus-registros/:id', obtem_meus_registros)

// Função responsável por cadastrar pertences
async function cadastra_pertences(req, res) {

    // Aguardando a conexão com o banco
    const db = await dbPromise

    // Recebendo os dados enviados na requisição
    const nome = req.body.nome
    const descricao = req.body.descricao
    const categoria = req.body.categoria
    const local = req.body.local
    const data = req.body.data
    const horario = req.body.horario
    const imagem = req.body.imagem
    const tipo = req.body.tipo
    const usuario_id = req.body.usuario_id

    // Verificando os campos obrigatórios
    if (!nome || !descricao || !categoria || !local ||
        !data || !tipo || !usuario_id) {

        return res.status(400).json({
            mensagem: "Preencha todos os campos obrigatórios"
        })
    }

    // Verificando o tipo do pertence
    if (tipo !== "perdido" && tipo !== "encontrado") {
        return res.status(400).json({
            mensagem: "Tipo de pertence inválido"
        })
    }

    // Buscando o usuário no banco de dados
    const usuario = await db.get(
        "SELECT * FROM usuarios WHERE id = ?",
        [usuario_id]
    )

    // Verificando se o usuário existe
    if (!usuario) {
        return res.status(404).json({
            mensagem: "Usuário não encontrado"
        })
    }

    // Verificando a permissão para cadastrar objetos encontrados
    if (tipo === "encontrado" && usuario.tipo !== "funcionario") {
        return res.status(403).json({
            mensagem: "Apenas funcionários podem cadastrar objetos encontrados"
        })
    }

    // Inserindo os dados na tabela pertences
    await db.run(
        `INSERT INTO pertences
        (nome, descricao, categoria, local, data,
        horario, imagem, tipo, usuario_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [nome, descricao, categoria, local, data,
        horario || null, imagem || null, tipo, usuario_id]
    )

    // Retornando uma mensagem de sucesso
    return res.status(201).json({
        mensagem: "Objeto adicionado com sucesso"
    })
}

// Função responsável por consultar os pertences
async function obtem_pertences(req, res) {

    // Aguardando a conexão com o banco
    const db = await dbPromise

    // Recebendo a categoria informada na URL
    const categoria = req.query.categoria

    // Verificando se foi informada uma categoria
    if (categoria) {

        // Consultando os pertences pendentes da categoria
        const resultado = await db.all(
            "SELECT * FROM pertences WHERE categoria = ? AND status = 'pendente'",
            [categoria]
        )

        return res.json(resultado)
    }

    // Consultando somente os pertences pendentes
    const resultado = await db.all(
        "SELECT * FROM pertences WHERE status = 'pendente'"
    )

    // Retornando os dados em JSON
    return res.json(resultado)
}

// Função responsável por consultar um pertence pelo ID
async function obtem_pertence(req, res) {

    // Aguardando a conexão com o banco
    const db = await dbPromise

    // Recebendo o ID informado na URL
    const id = req.params.id

    // Buscando o pertence no banco de dados
    const pertence = await db.get(
        "SELECT * FROM pertences WHERE id = ?",
        [id]
    )

    // Verificando se o pertence existe
    if (!pertence) {
        return res.status(404).json({
            mensagem: "Pertence não encontrado"
        })
    }

    // Retornando os dados do pertence
    return res.json(pertence)
}

// Função responsável pelo login do usuário
async function realiza_login(req, res) {

    // Aguardando a conexão com o banco
    const db = await dbPromise

    // Recebendo a matrícula e a senha
    const matricula = req.body.matricula
    const senha = req.body.senha

    // Buscando o usuário no banco de dados
    const usuario = await db.get(
        `SELECT id, nome, matricula, turma, telefone, email, tipo
        FROM usuarios
        WHERE matricula = ? AND senha_hash = ?`,
        [matricula, senha]
    )

    // Verificando se o usuário foi encontrado
    if (!usuario) {
        return res.status(401).json({
            mensagem: "Matrícula ou senha incorreta"
        })
    }

    // Retornando os dados do usuário
    return res.status(200).json({
        mensagem: "Login realizado com sucesso",
        usuario: usuario
    })
}

// Função responsável por consultar os registros de um usuário
async function obtem_meus_registros(req, res) {

    // Aguardando a conexão com o banco
    const db = await dbPromise

    // Recebendo o ID do usuário
    const id = req.params.id

    // Consultando os pertences cadastrados pelo usuário
    const resultado = await db.all(
        "SELECT * FROM pertences WHERE usuario_id = ?",
        [id]
    )

    // Retornando os registros do usuário
    return res.json(resultado)
}

// Função responsável por atualizar o status de um pertence

async function atualiza_status(req, res) {

    // Aguardando a conexão com o banco
    const db = await dbPromise

    // Recebendo os dados da requisição
    const id = req.params.id
    const status = req.body.status
    const usuario_id = req.body.usuario_id

    // Verificando se o usuário é um funcionário
    const usuario = await db.get(
        "SELECT * FROM usuarios WHERE id = ?",
        [usuario_id]
    )

    if (!usuario || usuario.tipo !== "funcionario") {
        return res.status(403).json({
            mensagem: "Apenas funcionários podem atualizar a situação"
        })
    }

    // Verificando se o pertence existe
    const pertence = await db.get(
        "SELECT * FROM pertences WHERE id = ?",
        [id]
    )

    if (!pertence) {
        return res.status(404).json({
            mensagem: "Pertence não encontrado"
        })
    }

    let resultado

    // Atualizando um pertence perdido para encontrado
    if (status === "encontrado") {
        resultado = await db.run(
            "UPDATE pertences SET tipo = 'encontrado' WHERE id = ? AND tipo = 'perdido' AND status = 'pendente'",
            [id]
        )
    }

    // Marcando um pertence encontrado como devolvido
    else if (status === "devolvido") {
        resultado = await db.run(
            "UPDATE pertences SET status = 'devolvido' WHERE id = ? AND tipo = 'encontrado' AND status = 'pendente'",
            [id]
        )
    }

    else {
        return res.status(400).json({
            mensagem: "Status inválido"
        })
    }

    // Verificando se a alteração foi realizada
    if (resultado.changes === 0) {
        return res.status(409).json({
            mensagem: "Alteração não permitida"
        })
    }

    return res.json({
        mensagem: "Situação atualizada com sucesso"
    })
}


// Iniciando o servidor na porta 9000
app.listen(9000, () => console.log("Executando na porta 9000..."))

// Consultando todo o histórico por ordem de cadastro
async function obtem_feed(req, res) {
    const db = await dbPromise
    const resultado = await db.all(
        "SELECT * FROM pertences ORDER BY id DESC"
    )
    return res.json(resultado)
}

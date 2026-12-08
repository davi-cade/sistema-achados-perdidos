
import { randomInt, randomUUID } from 'node:crypto'


import express from 'express'

import { dbPromise, prepararFotoPerfil } from './database/db.js'

await prepararFotoPerfil()

const app = express()

app.use(express.static("public"))

app.use(express.json({ limit: "5mb" }))

app.get('/feed', obtem_feed)
app.get('/pertences', obtem_pertences)
app.post('/pertences', cadastra_pertences)
app.get('/pertences/:id', obtem_pertence)
app.put('/pertences/:id', atualiza_status)
app.delete('/pertences/:id', exclui_pertence)
app.post('/login', realiza_login)
app.post('/cadastro', cadastra_usuario)
app.post('/recuperar-senha', solicitar_recuperacao)
app.post('/validar-codigo', validar_codigo)
app.post('/nova-senha', alterar_senha)
app.get('/meus-registros/:id', obtem_meus_registros)

async function cadastra_pertences(req, res) {

    const db = await dbPromise

    const nome = req.body.nome
    const descricao = req.body.descricao
    const categoria = req.body.categoria
    const local = req.body.local
    const data = req.body.data
    const horario = req.body.horario
    const imagem = req.body.imagem

    if (typeof imagem !== "string" ||
        !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(imagem) ||
        imagem.length > 2800000) {

        return res.status(400).json({
            mensagem: "Selecione uma foto JPG, PNG ou WebP de até 2 MB"
        })
    }

    const tipo = req.body.tipo
    const usuario_id = req.body.usuario_id

    if (!nome || !descricao || !categoria || !local ||
        !data || !tipo || !usuario_id) {

        return res.status(400).json({
            mensagem: "Preencha todos os campos obrigatórios"
        })
    }

    if (tipo !== "perdido" && tipo !== "encontrado") {
        return res.status(400).json({
            mensagem: "Tipo de pertence inválido"
        })
    }

    const usuario = await db.get(
        "SELECT * FROM usuarios WHERE id = ?",
        [usuario_id]
    )

    if (!usuario) {
        return res.status(404).json({
            mensagem: "Usuário não encontrado"
        })
    }



    await db.run(
        `INSERT INTO pertences
        (nome, descricao, categoria, local, data,
        horario, imagem, tipo, usuario_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [nome, descricao, categoria, local, data,
        horario || null, imagem || null, tipo, usuario_id]
    )

    return res.status(201).json({
        mensagem: "Objeto adicionado com sucesso"
    })
}

async function obtem_pertences(req, res) {

    const db = await dbPromise

    const categoria = req.query.categoria

    if (categoria) {

        const resultado = await db.all(
            "SELECT * FROM pertences WHERE categoria = ? AND status = 'pendente'",
            [categoria]
        )

        return res.json(resultado)
    }

    const resultado = await db.all(
        "SELECT * FROM pertences WHERE status = 'pendente'"
    )

    return res.json(resultado)
}

async function obtem_pertence(req, res) {

    const db = await dbPromise

    const id = req.params.id

    const pertence = await db.get(
        "SELECT * FROM pertences WHERE id = ?",
        [id]
    )

    if (!pertence) {
        return res.status(404).json({
            mensagem: "Pertence não encontrado"
        })
    }

    return res.json(pertence)
}

async function realiza_login(req, res) {

    const db = await dbPromise

    const matricula = req.body.matricula
    const senha = req.body.senha

    const usuario = await db.get(
        `SELECT id, nome, matricula, turma, telefone, email, tipo, foto
        FROM usuarios
        WHERE matricula COLLATE NOCASE = ? AND senha_hash = ?`,
        [matricula, senha]
    )

    if (!usuario) {
        return res.status(401).json({
            mensagem: "Matrícula ou senha incorreta"
        })
    }

    return res.status(200).json({
        mensagem: "Login realizado com sucesso",
        usuario: usuario
    })
}

async function obtem_meus_registros(req, res) {

    const db = await dbPromise

    const id = req.params.id

    const resultado = await db.all(
        "SELECT * FROM pertences WHERE usuario_id = ?",
        [id]
    )

    return res.json(resultado)
}


async function atualiza_status(req, res) {

    const db = await dbPromise

    const id = req.params.id
    const status = req.body.status
    const usuario_id = req.body.usuario_id

    const usuario = await db.get(
        "SELECT * FROM usuarios WHERE id = ?",
        [usuario_id]
    )

    if (!usuario || usuario.tipo !== "funcionario") {
        return res.status(403).json({
            mensagem: "Apenas funcionários podem atualizar a situação"
        })
    }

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

    if (status === "encontrado") {
        resultado = await db.run(
            "UPDATE pertences SET tipo = 'encontrado' WHERE id = ? AND tipo = 'perdido' AND status = 'pendente'",
            [id]
        )
    }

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

    if (resultado.changes === 0) {
        return res.status(409).json({
            mensagem: "Alteração não permitida"
        })
    }

    return res.json({
        mensagem: "Situação atualizada com sucesso"
    })
}


app.listen(9000, () => console.log("Executando na porta 9000..."))

async function obtem_feed(req, res) {
    const db = await dbPromise
    const resultado = await db.all(
        "SELECT * FROM pertences ORDER BY id DESC"
    )
    return res.json(resultado)
}


const codigosRecuperacao = new Map()

async function solicitar_recuperacao(req, res) {
    const db = await dbPromise

    const matricula = req.body.matricula
    const email = req.body.email

    const usuario = await db.get(
        "SELECT id FROM usuarios WHERE matricula COLLATE NOCASE = ? AND email = ?",
        [matricula, email]
    )

    if (!usuario) {
        return res.status(404).json({
            mensagem: "Matrícula ou e-mail não encontrado"
        })
    }

    for (const [chave, registro] of codigosRecuperacao) {
        if (registro.usuario_id === usuario.id ||
            Date.now() > registro.validade) {
            codigosRecuperacao.delete(chave)
        }
    }

    const codigo = String(randomInt(100000, 1000000))

    const solicitacao = randomUUID()

    codigosRecuperacao.set(solicitacao, {
        usuario_id: usuario.id,
        codigo: codigo,
        validade: Date.now() + 5 * 60 * 1000,
        tentativas: 0,
        validado: false
    })

    console.log("Código de recuperação:", codigo)

    return res.json({
        mensagem: "Código gerado com sucesso",
        solicitacao: solicitacao
    })
}

function validar_codigo(req, res) {
    const solicitacao = req.body.solicitacao
    const codigo = req.body.codigo

    const registro = codigosRecuperacao.get(solicitacao)

    if (!registro || Date.now() > registro.validade) {
        codigosRecuperacao.delete(solicitacao)

        return res.status(400).json({
            mensagem: "Código expirado. Solicite novamente."
        })
    }

    if (registro.validado) {
        return res.status(400).json({
            mensagem: "Este código já foi utilizado."
        })
    }

    registro.tentativas++

    if (registro.codigo !== String(codigo)) {

        if (registro.tentativas >= 5) {
            codigosRecuperacao.delete(solicitacao)
        }

        return res.status(400).json({
            mensagem: "Código incorreto"
        })
    }

    registro.validado = true
    registro.autorizacao = randomUUID()

    return res.json({
        mensagem: "Código validado com sucesso",
        autorizacao: registro.autorizacao
    })
}

async function alterar_senha(req, res) {
    const solicitacao = req.body.solicitacao
    const autorizacao = req.body.autorizacao
    const senha = req.body.senha

    const registro = codigosRecuperacao.get(solicitacao)

    if (!registro ||
        !registro.validado ||
        registro.autorizacao !== autorizacao ||
        Date.now() > registro.validade) {

        return res.status(400).json({
            mensagem: "Solicitação de recuperação inválida ou expirada"
        })
    }

    if (typeof senha !== "string" || senha.trim().length < 6) {
        return res.status(400).json({
            mensagem: "A senha deve possuir pelo menos seis caracteres"
        })
    }

    codigosRecuperacao.delete(solicitacao)

    const db = await dbPromise

    await db.run(
        "UPDATE usuarios SET senha_hash = ? WHERE id = ?",
        [senha, registro.usuario_id]
    )

    return res.json({
        mensagem: "Senha alterada com sucesso"
    })
}


async function cadastra_usuario(req, res) {

    const db = await dbPromise

    const { nome, matricula, turma, telefone, email, senha, foto } = req.body

    const campos = [nome, matricula, turma, telefone, email, senha]

    if (campos.some(campo =>
        typeof campo !== "string" || !campo.trim())) {

        return res.status(400).json({
            mensagem: "Preencha todos os campos obrigatórios"
        })
    }

    if (senha.trim().length < 6) {
        return res.status(400).json({
            mensagem: "A senha deve possuir pelo menos seis caracteres"
        })
    }

    if (typeof foto !== "string" ||
        !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(foto) ||
        foto.length > 2800000) {

        return res.status(400).json({
            mensagem: "Selecione uma foto JPG, PNG ou WebP de até 2 MB"
        })
    }

    const existente = await db.get(
        "SELECT id FROM usuarios WHERE matricula COLLATE NOCASE = ? OR LOWER(email) = LOWER(?)",
        [matricula.trim(), email.trim()]
    )

    if (existente) {
        return res.status(409).json({
            mensagem: "Matrícula ou e-mail já cadastrado"
        })
    }

    try {
        await db.run(
            `INSERT INTO usuarios
            (nome, matricula, turma, telefone, email, senha_hash, foto, tipo)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                nome.trim(),
                matricula.trim(),
                turma.trim(),
                telefone.trim(),
                email.trim(),
                senha,
                foto,
                "aluno"
            ]
        )

        return res.status(201).json({
            mensagem: "Cadastro realizado com sucesso"
        })

    } catch (erro) {
        if (erro.code === "SQLITE_CONSTRAINT") {
            return res.status(409).json({
                mensagem: "Matrícula já cadastrada"
            })
        }

        throw erro
    }
}


async function exclui_pertence(req, res) {

    const db = await dbPromise

    const id = req.params.id
    const matricula = req.body.matricula
    const senha = req.body.senha

    const usuario = await db.get(
        `SELECT id FROM usuarios
        WHERE matricula COLLATE NOCASE = ?
        AND senha_hash = ?
        AND tipo = 'funcionario'`,
        [matricula, senha]
    )

    if (!usuario) {
        return res.status(403).json({
            mensagem: "Credenciais de funcionário inválidas"
        })
    }

    const pertence = await db.get(
        "SELECT id, status FROM pertences WHERE id = ?",
        [id]
    )

    if (!pertence) {
        return res.status(404).json({
            mensagem: "Pertence não encontrado"
        })
    }

    const resultado = await db.run(
        "DELETE FROM pertences WHERE id = ? AND status = 'pendente'",
        [id]
    )

    if (resultado.changes === 0) {
        return res.status(409).json({
            mensagem: "Este registro não pode ser excluído"
        })
    }

    return res.json({
        mensagem: "Registro excluído com sucesso"
    })
}

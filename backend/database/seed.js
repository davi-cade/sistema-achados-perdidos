
import { dbPromise } from "./db.js"

// Função responsável por cadastrar os usuários de teste
async function popular_tabela_usuarios() {
    const db = await dbPromise

    // Cadastrando Davi
    await db.run(
        `INSERT OR IGNORE INTO usuarios
        (nome, matricula, senha_hash, turma, telefone, email, tipo)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        ["Davi Cadé", "20261001", "123456", "ADS 3",
        "87900000001", "davi@example.com", "aluno"]
    )

    // Cadastrando Miguel
    await db.run(
        `INSERT OR IGNORE INTO usuarios
        (nome, matricula, senha_hash, turma, telefone, email, tipo)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        ["Miguel Moura", "20261002", "123456", "ADS 3",
        "87900000002", "miguel@example.com", "aluno"]
    )

    // Cadastrando Cauã
    await db.run(
        `INSERT OR IGNORE INTO usuarios
        (nome, matricula, senha_hash, turma, telefone, email, tipo)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        ["Cauã Vinícius", "20261003", "123456", null,
        "87900000003", "caua@example.com", "funcionario"]
    )

    // Exibindo uma mensagem no terminal
    console.log("Usuários cadastrados com sucesso!")
}

async function criar_tabela_pertences() {
    const db = await dbPromise

    await db.run(`CREATE TABLE IF NOT EXISTS pertences (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        descricao TEXT NOT NULL,
        categoria TEXT NOT NULL,
        local TEXT NOT NULL,
        data TEXT NOT NULL,
        horario TEXT,
        imagem TEXT,
        tipo TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pendente',
        usuario_id INTEGER NOT NULL,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    )`)
}

async function criar_tabela_usuarios() {
    const db = await dbPromise

    await db.run(`CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        matricula TEXT NOT NULL UNIQUE,
        senha_hash TEXT NOT NULL,
        foto TEXT,
        turma TEXT,
        telefone TEXT,
        email TEXT,
        tipo TEXT NOT NULL DEFAULT 'aluno'
    )`)
}

// Criando a tabela de usuários
await criar_tabela_usuarios()

// Criando a tabela de pertences
await criar_tabela_pertences()

// Cadastrando os usuários de teste
await popular_tabela_usuarios()
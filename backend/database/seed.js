import { dbPromise } from "./db.js"

// Função responsável por criar a tabela de usuários
async function criar_tabela_usuarios() {
    const db = await dbPromise

    await db.run(`CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        matricula TEXT NOT NULL UNIQUE,
        senha_hash TEXT NOT NULL,
        turma TEXT,
        telefone TEXT,
        email TEXT,
        tipo TEXT NOT NULL DEFAULT 'aluno'
    )`)
}

// Função responsável por criar a tabela de pertences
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

// Criando a tabela de usuários
await criar_tabela_usuarios()

// Criando a tabela de pertences
await criar_tabela_pertences()
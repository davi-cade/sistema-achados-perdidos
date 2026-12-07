// Importando a função responsável por abrir o banco de dados
import { open } from 'sqlite'

// Importando a biblioteca SQLite3
import sqlite3 from 'sqlite3'

// Criando a conexão com o banco de dados
const dbPromise = open({
    // Caminho do arquivo do banco de dados
    filename: './database/SAP.db',

    // Driver utilizado para acessar o SQLite
    driver: sqlite3.Database
})

// Aguardando a conexão com o banco de dados
const db = await dbPromise

// Ativando a verificação das chaves estrangeiras
await db.run("PRAGMA foreign_keys = ON")

// Exportando a conexão para utilizar em outros arquivos
export { dbPromise }

// Adicionando a coluna de foto aos bancos já existentes
async function prepararFotoPerfil() {
    const db = await dbPromise

    const colunas = await db.all("PRAGMA table_info(usuarios)")

    if (colunas.length > 0 &&
        !colunas.some(coluna => coluna.name === "foto")) {

        await db.run("ALTER TABLE usuarios ADD COLUMN foto TEXT")
    }
}

export { prepararFotoPerfil }

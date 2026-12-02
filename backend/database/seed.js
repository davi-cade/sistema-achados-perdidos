import { dbPromise } from "./db.js"

async function criar_tabela_livros() {
    const db = await dbPromise
    await db.run(`CREATE TABLE IF NOT EXISTS SAP (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            autor TEXT NOT NULL)`
        )
}
async function popular_tabela() {
    const db = await dbPromise
    await db.run("INSERT INTO SAP (nome, autor) VALUES (?,?)", ["Carrie", "Stephen King"])

    console.log(await db.all("SELECT * FROM SAP"))

}
await criar_tabela_livros()
await popular_tabela()
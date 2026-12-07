
// Exibindo os dados do usuário que realizou o login
function carregarPerfil() {
    if (!usuario) return

    document.querySelector("#nome-usuario").textContent =
        usuario.nome

    document.querySelector("#matricula").textContent =
        usuario.matricula

    document.querySelector("#turma").textContent =
        usuario.turma || "Não se aplica"

    document.querySelector("#telefone").textContent =
        usuario.telefone || "Não informado"

    document.querySelector("#email").textContent =
        usuario.email || "Não informado"

    document.querySelector("#tipo-usuario").textContent =
        usuario.tipo === "funcionario" ? "Funcionário" : "Aluno"
}

// Identificando a situação do pertence
function identificarSituacao(pertence) {
    if (pertence.status === "devolvido") {
        return "devolvido"
    }

    return pertence.tipo
}

// Criando um card para cada registro do usuário
function criarRegistro(pertence) {

    const card = document.createElement("a")
    card.className = "registro-item"
    card.href = "detalhes.html?id=" + pertence.id

    const nome = document.createElement("h3")
    nome.textContent = pertence.nome

    const categoria = document.createElement("p")
    categoria.textContent = "Categoria: " + pertence.categoria

    const descricao = document.createElement("p")
    descricao.textContent = pertence.descricao

    const local = document.createElement("p")
    local.textContent = "Local: " + pertence.local

    const data = document.createElement("p")
    data.textContent =
        "Data: " + pertence.data.split("-").reverse().join("/")

    // Exibindo a situação atual
    const situacao = identificarSituacao(pertence)

    const etiqueta = document.createElement("span")
    etiqueta.className = "situacao-card situacao-" + situacao

    etiqueta.textContent =
        situacao.charAt(0).toUpperCase() + situacao.slice(1)

    card.append(
        nome,
        categoria,
        descricao,
        local,
        data,
        etiqueta
    )

    return card
}

// Consultando somente os registros do usuário logado
async function carregarMeusRegistros() {
    if (!usuario) return

    const lista = document.querySelector("#lista-registros")

    try {

        const resposta = await fetch(
            "/meus-registros/" + usuario.id
        )

        if (!resposta.ok) {
            throw new Error("Erro ao consultar registros")
        }

        const registros = await resposta.json()

        // Organizando do cadastro mais recente ao mais antigo
        registros.sort(function(a, b) {
            return b.id - a.id
        })

        lista.innerHTML = ""

        // Verificando se o usuário possui registros
        if (registros.length === 0) {
            lista.textContent = "Você ainda não possui registros."
            return
        }

        // Inserindo os cards na página
        for (const pertence of registros) {
            lista.append(criarRegistro(pertence))
        }

    } catch (erro) {
        lista.textContent = "Não foi possível carregar os registros."
        console.log(erro)
    }
}

// Executando as funções ao abrir a página
carregarPerfil()
carregarMeusRegistros()


// Exibindo a foto de perfil cadastrada
if (usuario && usuario.foto) {

    const espacoFoto =
        document.querySelector(".foto-placeholder")

    if (espacoFoto) {
        const imagem = document.createElement("img")

        imagem.src = usuario.foto
        imagem.alt = "Foto de perfil de " + usuario.nome
        imagem.className = "foto-placeholder"
        imagem.style.objectFit = "cover"

        espacoFoto.replaceWith(imagem)
    }
}

// Selecionando o formulário de registro de achado
const formulario = document.querySelector("#form-registro")

// Executando a função quando o formulário for enviado
formulario.addEventListener("submit", cadastraAchado)

// Função responsável por cadastrar o pertence encontrado
async function cadastraAchado(evento) {

    // Impedindo o recarregamento automático da página
    evento.preventDefault()

    // Verificando se existe um usuário logado
    if (!usuario) {
        window.location.href = "index.html"
        return
    }

    // Coletando os dados preenchidos no formulário
    // Verificando a imagem selecionada
    const arquivo = document.querySelector("#imagem").files[0]

    if (!arquivo) {
        alert("Selecione uma foto do pertence")
        return
    }

    const formatos = ["image/jpeg", "image/png", "image/webp"]

    if (!formatos.includes(arquivo.type)) {
        alert("Selecione uma imagem JPG, PNG ou WebP")
        return
    }

    if (arquivo.size > 2 * 1024 * 1024) {
        alert("A imagem deve possuir no máximo 2 MB")
        return
    }

    const pertence = {
        nome: document.querySelector("#nome-objeto").value.trim(),
        categoria: document.querySelector("#categoria").value,
        descricao: document.querySelector("#descricao").value.trim(),
        data: document.querySelector("#data-perda").value,
        local: document.querySelector("#local-perda").value.trim(),
        tipo: "encontrado",
        usuario_id: usuario.id
    }

    // Selecionando o botão de cadastro
    const botao = formulario.querySelector("button")

    // Impedindo que o formulário seja enviado duas vezes
    botao.disabled = true

    try {

        // Adicionando a imagem aos dados do pertence
        pertence.imagem = await converterImagem(arquivo)


        // Enviando os dados para o back-end
        const resposta = await fetch("/pertences", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(pertence)
        })

        // Convertendo a resposta do servidor em um objeto
        const resultado = await resposta.json()

        // Verificando se ocorreu algum erro no cadastro
        if (!resposta.ok) {
            alert(resultado.mensagem)
            return
        }

        // Redirecionando após o cadastro ser realizado
        window.location.href = "achado-registrado.html"

    } catch (erro) {

        // Exibindo uma mensagem caso ocorra um erro
        alert("Não foi possível registrar o pertence")

        console.log(erro)

    } finally {

        // Liberando novamente o botão de cadastro
        botao.disabled = false
    }
}


// Convertendo a imagem do pertence para Base64
function converterImagem(arquivo) {
    return new Promise(function(resolve, reject) {

        const leitor = new FileReader()

        leitor.onload = function() {
            resolve(leitor.result)
        }

        leitor.onerror = reject

        leitor.readAsDataURL(arquivo)
    })
}

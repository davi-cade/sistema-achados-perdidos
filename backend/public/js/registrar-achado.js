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

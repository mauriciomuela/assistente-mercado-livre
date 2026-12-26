# Assistente de Margem para Mercado Livre

Extensão gratuita para o Chrome. Ela mostra **quanto sobra em cada venda** direto na página do anúncio e salva os produtos da busca em planilha.

Sem cadastro, sem senha e sem mensalidade.

<img src="imagens/painel.png" alt="Painel da extensão com preço, custo, comissão, imposto e o lucro por venda" width="300">

## O que ela faz

- **Calcula a margem:** lucro por venda, margem, retorno sobre o custo e preço mínimo para não ter prejuízo.
- **Mostra quanto pagar no produto:** você escolhe a margem que quer e ela diz o custo máximo.
- **Lembra o que você digitou:** custo e frete ficam guardados por anúncio.
- **Exporta a busca:** título, preço, marca ou loja, nota, vendidos, frete grátis e link, em um arquivo que abre no Excel ou no Google Planilhas. Vão os produtos da página que está aberta.

## Como instalar

Você precisa de um computador com Google Chrome. Também deve funcionar no Edge, no Brave e no Opera, mas o teste foi feito no Chrome.

1. **[Baixe o arquivo ZIP](https://github.com/mauriciomuela/assistente-mercado-livre/releases/latest/download/assistente-de-margem.zip)**.
2. Clique no arquivo com o botão direito e escolha **Extrair tudo**. Guarde a pasta em um lugar fixo, como Documentos. Se você apagar ou mudar a pasta de lugar, a extensão para de funcionar.
3. No Chrome, digite `chrome://extensions` na barra de endereço e aperte Enter.
4. Ligue o **Modo do desenvolvedor**, no canto superior direito.
5. Clique em **Carregar sem compactação** e escolha a pasta `assistente-de-margem`, a que tem o arquivo `manifest.json` dentro.

Pronto. Abra um anúncio no Mercado Livre e clique no botão verde **Calcular margem**, embaixo à esquerda. Se a página já estava aberta, atualize com F5.

### Como atualizar

Baixe o ZIP novo, substitua os arquivos na mesma pasta e clique no botão de recarregar da extensão, em `chrome://extensions`.

### Como remover

Em `chrome://extensions`, clique em **Remover**. Os valores guardados são apagados junto.

## Confira os valores

A comissão começa em 12% **só como exemplo**. Comissão, frete e taxas mudam conforme a categoria, o tipo de anúncio e a sua conta. Veja os valores certos na sua conta e digite no painel. A extensão faz a conta, mas a decisão do preço é sua.

## Privacidade

- Não envia nenhum dado para fora do seu computador. Não existe servidor.
- Não pede login e não acessa a sua conta.
- Lê apenas o que já aparece na página para qualquer visitante.
- O que você digita fica guardado só no seu navegador. Para apagar, clique no ícone da extensão e em **Apagar valores guardados**.

## Avisos

- Projeto independente. **Não é um produto do Mercado Livre e não tem ligação, parceria ou aprovação da empresa.** "Mercado Livre" é marca do seu dono e aparece aqui só para dizer onde a extensão funciona.
- Oferecido como está, sem garantia e sem suporte. Se o site mudar, algum dado pode deixar de aparecer; a calculadora continua funcionando com os valores digitados.
- Use com respeito aos termos do site. A exportação só salva a página que você abriu; ela não navega sozinha.

## Para quem programa

JavaScript puro, sem dependências e sem etapa de compilação. O código está em `extensao/`.

| Arquivo | Função |
|---|---|
| `calculo.js` | as contas |
| `pagina.js` | leitura da página |
| `painel.js` | painel da calculadora |
| `exportar.js` | planilha da busca |

Teste das contas, com Node.js 20 ou mais novo:

```
node --test testes/calculo.test.js
```

## Licença

[MIT](LICENSE). Pode usar, mudar e distribuir, inclusive em trabalho comercial, mantendo o aviso de autoria.

Feito por [Maurício Muela](https://mauriciomuela.com.br).

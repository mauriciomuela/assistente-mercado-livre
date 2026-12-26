# Assistente do Vendedor para Mercado Livre

Extensão gratuita para o Chrome. Na página do anúncio, ela mostra **quanto sobra em cada venda** e o que falta no anúncio. Na busca, mostra um **raio-x dos preços** e salva os produtos em planilha.

Sem cadastro, sem senha e sem mensalidade.

<img src="imagens/painel.png" alt="Painel no anúncio com lucro por venda, quanto pagar no produto, análise do anúncio e dados do vendedor" width="300"> <img src="imagens/busca.png" alt="Raio-x da busca com menor preço, preço do meio e maior preço, frete grátis, Full, patrocinados e mais vendidos" width="300">

*Imagens com produtos de exemplo.*

## O que ela faz

**No anúncio**

- **Lucro por venda:** margem, retorno sobre o custo e preço mínimo para não ter prejuízo. O preço vem da página; custo, comissão, imposto e frete você digita.
- **Quanto pagar no produto:** o custo ótimo e o custo limite, conforme a margem que você quer e a menor que aceita.
- **Análise do anúncio:** fotos, vídeo, título, ficha técnica, descrição, frete grátis e nota. Mostra o que está bom e o que falta.
- **Vendas estimadas:** a partir do número de vendidos que aparece na página.
- **Vendedor:** loja oficial, nível MercadoLíder, total de vendas e atendimento, quando a página mostra.
- **Memória:** custo e frete ficam guardados por anúncio.

**Na busca**

- **Raio-x:** menor preço, preço do meio e maior preço, e quantos têm frete grátis, Full ou são patrocinados.
- **Mais vendidos** da página aberta.
- **Planilha:** título, preço, marca ou loja, nota, vendidos, frete grátis, Full, patrocinado e link, em um arquivo que abre no Excel ou no Google Planilhas.

## Como instalar

Você precisa de um computador com Google Chrome. Também deve funcionar no Edge, no Brave e no Opera, mas o teste foi feito no Chrome.

1. **[Baixe o arquivo ZIP](https://github.com/mauriciomuela/assistente-mercado-livre/releases/latest/download/assistente-de-margem.zip)**.
2. Clique no arquivo com o botão direito e escolha **Extrair tudo**. Guarde a pasta em um lugar fixo, como Documentos. Se você apagar ou mudar a pasta de lugar, a extensão para de funcionar.
3. No Chrome, digite `chrome://extensions` na barra de endereço e aperte Enter.
4. Ligue o **Modo do desenvolvedor**, no canto superior direito.
5. Clique em **Carregar sem compactação** e escolha a pasta `assistente-de-margem`, a que tem o arquivo `manifest.json` dentro.

Pronto. Abra um anúncio no Mercado Livre e clique no botão verde **Analisar anúncio**, embaixo à esquerda. Na busca, o botão é **Raio-x da busca**. Se a página já estava aberta, atualize com F5.

### Como atualizar

Baixe o ZIP novo, substitua os arquivos na mesma pasta e clique no botão de recarregar da extensão, em `chrome://extensions`.

### Como remover

Em `chrome://extensions`, clique em **Remover**. Os valores guardados são apagados junto.

## Confira os valores

A comissão começa em 12% **só como exemplo**. Comissão, frete e taxas mudam conforme a categoria, o tipo de anúncio e a sua conta. Veja os valores certos na sua conta e digite no painel. A extensão faz a conta, mas a decisão do preço é sua.

A análise do anúncio usa critérios desta extensão e **não é a nota oficial do Mercado Livre**. As vendas são estimativas: o site arredonda o número e, em página de catálogo, soma todos os vendedores do produto. Descrição e ficha técnica podem carregar só depois que você rola a página.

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
| `painel.js` | painel do anúncio e da busca |
| `exportar.js` | planilha da busca |

Teste das contas, com Node.js 20 ou mais novo:

```
node --test testes/calculo.test.js
```

## Licença

[MIT](LICENSE). Pode usar, mudar e distribuir, inclusive em trabalho comercial, mantendo o aviso de autoria.

Feito por [Maurício Muela](https://mauriciomuela.com.br).

# Lucro Claro

Painel web que mostra o **lucro real** da loja de um MEI que vende em marketplaces, em linguagem simples e com gráficos, para quem não conhece termos como GMV ou ROAS.

**Demonstração:** [lucro-claro-nshh.vercel.app](https://lucro-claro-nshh.vercel.app). Ela já abre com dados fictícios de uma loja (babuche, lip gloss, maquiagem infantil), então não precisa importar nada.

![Tela inicial com lucro, vendas, limite do MEI e o gráfico mês a mês](docs/inicio.png)

## O problema

A Central do Vendedor da Shopee mostra vendas, mas não responde perguntas simples do dia a dia:

- Quanto **sobrou de verdade** depois das taxas, do custo do produto, da sacola e da etiqueta?
- Qual produto está dando **prejuízo** sem eu perceber?
- Estou perto do **limite de faturamento do MEI**?
- Este mês foi melhor ou pior que o mês passado?

O projeto nasceu de uma necessidade real: sou vendedor MEI na Shopee e fazia essas contas na mão.

## A solução

O Lucro Claro lê os relatórios exportados da Central do Vendedor e transforma em respostas diretas, como *"R$ 166,46 a mais do que em outubro"* e *"Faltam R$ 654,54 para bater sua meta"*.

| Tela | O que responde |
| --- | --- |
| **Início** | Saudação com o seu nome e três abas: visão geral (lucro, vendas, descontos, limite do MEI, gráfico mês a mês e a conta do mês), produtos do mês e metas |
| **Importar** | Basta soltar o relatório `.xlsx` ou `.csv` (Minha Renda, com o valor real, ou Pedidos, com as vendas de hoje); se as colunas mudarem, dá para apontá-las manualmente; a mesma página traz o passo a passo, com imagens, para baixar cada relatório na Shopee |
| **Produtos e custos** | Valor de compra e de venda de cada produto e versão, estimativa do que sobra por venda, custos extras e taxas |
| **Comparar meses** | Dois meses lado a lado: pedidos, vendas, lucro, vendas dia a dia e produtos |
| **Lucro por produto** | Tabela e gráfico com vendas, custos, lucro e margem, destacando o que dá prejuízo |
| **Perguntas frequentes** | Respostas para as dúvidas mais comuns: importar, dia ou mês, custos, MEI e backup |
| **Ficha para notas** | A partir do relatório de Pedidos, mostra cada pedido no formato da tela da Shopee, com clique para copiar, para emitir a nota fiscal, guarda o XML de cada nota e uma foto por cor de produto |
| **Desde o início** | Aba do Início com o lucro de todos os pedidos importados, a conta de tudo, mês a mês e aviso dos meses sem pedidos |
| **Respostas às avaliações** | Respostas prontas para copiar e colar na Shopee, filtradas por nota, por foto, vídeo ou só estrelas e por assunto, com o nome da loja e um emoji à sua escolha |
| **Controle MEI** | Faturamento do ano contra o limite, alerta a partir de 80%, projeção e lembrete do DAS |

![Comparação entre dois meses, lado a lado](docs/comparar.png)
![Lucro por produto, com o produto que dá prejuízo destacado](docs/lucro-por-produto.png)

Há um botão de **tema claro (creme e laranja) ou escuro (neutro)** no topo. Na primeira visita o app segue a preferência do sistema.

## Privacidade em primeiro lugar

Não existe servidor. O arquivo é lido no navegador, e os dados ficam salvos só no computador de quem usa (IndexedDB). Nada é enviado pela internet. O importador lê apenas as colunas necessárias: nome, dados bancários e usuários dos compradores presentes no relatório nunca são lidos nem guardados, e há um teste automatizado que garante isso. A única tela que lê dados do comprador é a **Ficha para notas**, que os mostra para você digitar a nota. Sem conta, ela só guarda, neste navegador, os pedidos em que você anexar o XML da nota. Nada disso entra no backup.

## Conta opcional

Com um projeto [Supabase](https://supabase.com) configurado, o site passa a oferecer conta com e-mail e senha para ver os mesmos dados no computador e no celular. Pedidos, produtos, custos, taxas, metas, fotos, a lista do dia da Ficha para notas e as notas fiscais guardadas vão para a conta, protegidos por regras que só deixam cada pessoa ler as próprias linhas. A lista e as notas incluem nome, CPF e endereço dos compradores. Cada relatório novo substitui a lista anterior, e apagar a lista ou uma nota apaga esses dados do servidor. Sem essa configuração, o site funciona como descrito acima.

1. Crie um projeto no Supabase e rode `supabase/schema.sql` e depois `supabase/invoices.sql` no editor SQL.
2. Em Authentication, informe o endereço do site em URL Configuration.
3. Copie `.env.example` para `.env.local` e preencha o endereço do projeto e a chave pública (nunca a chave secreta). Na Vercel, cadastre as duas variáveis.

## Como o lucro é calculado

```
Lucro = faturamento
        − taxas da plataforma
        − custo dos produtos
        − custos extras por pedido (sacola, etiqueta, fita...)
        − frete pago pelo vendedor
```

Há dois modos, e a tela sempre diz qual está em uso:

- **Real:** quando o pedido vem do relatório "Minha Renda", o lucro parte do valor que realmente caiu na carteira, com comissão, taxas e frete já descontados.
- **Estimado:** quando não há o valor real, as taxas são calculadas com a comissão e a taxa fixa cadastradas. Cada cadastro vale a partir de uma data, para uma mudança de taxa não alterar o lucro de pedidos antigos.

## Tecnologias

- **React 19** e **TypeScript**, com **Vite**
- **Tailwind CSS 4** para o visual responsivo
- **React Router** para as telas
- **Recharts** para os gráficos e **NumberFlow** para os números animados
- **Dexie** (IndexedDB) para guardar os dados no navegador
- **SheetJS** para ler `.xlsx` e `.csv`
- **Vitest** para os testes, **oxlint** para o lint
- Deploy na **Vercel**

## Como rodar

Pré-requisito: Node.js 20 ou superior.

```bash
npm install
npm run dev
```

Outros comandos:

```bash
npm test
npm run build
npm run lint
```

## Decisões técnicas

**Dinheiro em centavos, sempre inteiro.** Em JavaScript, `0.1 + 0.2` dá `0.30000000000000004`. Com inteiros, somar milhares de pedidos nunca "perde" centavos. Só converto para reais na hora de mostrar. Os custos do pedido são repartidos entre os itens pelo método do maior resto, para a soma dos itens sempre bater com o total.

**Cálculos em funções puras e testadas.** Lucro, margem, metas, períodos, comparação, limite do MEI e as frases mostradas na tela ficam fora do React, em `src/services`. É onde um erro custa caro para o usuário, então são mais de 200 testes cobrindo bordas como mês de 28 dias, dia 31 do DAS, base de comparação zero e meta batida com folga.

**Datas como texto `aaaa-mm-dd`.** Evita que um pedido de 31/10 vire 30/10 por causa de fuso horário. A tela inicial compara o mês atual com o mesmo trecho do mês anterior, e a comparação de meses avisa quando um deles ainda pode estar incompleto.

**Camada de fonte de dados isolada.** As telas só conhecem a interface `OrdersDataSource`. A planilha e a demonstração são duas implementações dela, e a integração com a API da Shopee entra como uma terceira, sem reescrever telas nem cálculos.

**Demonstração em banco separado.** Os dados fictícios são gerados de forma determinística e ficam em um banco próprio, então nunca se misturam com os dados reais do usuário.

**Acessibilidade.** O significado nunca depende só da cor (setas e texto no "a mais" e "a menos", selo "Prejuízo"), as abas e os gráficos têm descrições para leitores de tela, e tudo funciona pelo teclado.

**SheetJS pelo endereço oficial.** A versão do npm está desatualizada e tem vulnerabilidades conhecidas, então a instalação usa o pacote do `cdn.sheetjs.com`.

## Estrutura

```
src/
├─ app/            rotas, layout e modo de dados (demonstração ou real)
├─ pages/          uma tela por arquivo
├─ components/     componentes de cada tela e componentes de interface
├─ hooks/          carregam dados e entregam prontos para as telas
├─ services/
│  ├─ calculations/  lucro, metas, períodos, relatório do mês, ranking, MEI
│  ├─ import/        leitura da planilha e conversão em pedidos
│  └─ format/        moeda, datas, porcentagens e frases
├─ data-sources/   interface de origem dos pedidos (planilha, demonstração)
├─ db/             banco no navegador e repositórios
├─ demo/           gerador dos dados fictícios
└─ types/          tipos do domínio
```

## Limitações conhecidas

- O relatório "Minha Renda" **não informa a quantidade** vendida. O importador conta 1 unidade por produto e avisa na tela. O relatório de Pedidos traz a quantidade exata. O site reconhece o tipo e o período de cada arquivo pelo nome e pelos pedidos e, se o último relatório for de um dia só, a Início passa a falar do dia (hoje, a conta do dia, dia a dia) em vez do mês.
- Os limites e as regras do MEI mostrados no app são uma ajuda de acompanhamento e não substituem um contador. Confirme no Portal do Empreendedor.
- O relatório não informa a versão vendida (cor, tamanho, acessório). Cada venda vai para a versão cadastrada com o preço de venda mais próximo, então uma promoção grande pode classificar uma venda na versão errada.
- Os dados ficam em um único navegador. A tela **Configurações** gera um backup (arquivo `.json`, sem dados de compradores) para levar a outro computador.

## Próximos passos

- **Integração com a API oficial da Shopee (Open Platform)**, trocando a importação manual por sincronização automática, como uma nova fonte de dados.
- Remover produtos cadastrados e agrupar variações do mesmo produto.

## Autor

Matheus, estudante de Análise e Desenvolvimento de Sistemas e vendedor MEI.

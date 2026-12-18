import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../components/ui/Icon'
import { PageHeader } from '../components/ui/PageHeader'
import { cardClass, linkClass, sectionTitleClass } from '../components/ui/styles'
import { cloudEnabled } from '../services/cloud/instance'

function Question({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className={`group ${cardClass} !p-0`}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-medium [&::-webkit-details-marker]:hidden">
        {title}
        <Icon name="chevron" className="h-4 w-4 shrink-0 text-slate-600 transition-transform group-open:rotate-180" />
      </summary>
      <div className="flex flex-col gap-2 px-5 pb-4 text-sm text-slate-700">{children}</div>
    </details>
  )
}

function Shot({ name, alt }: { name: string; alt: string }) {
  return (
    <a href={`/faq/${name}.png`} target="_blank" rel="noreferrer" aria-label={`Abrir a imagem: ${alt}`} className="mt-1 block">
      <img
        src={`/faq/${name}.png`}
        alt={alt}
        loading="lazy"
        className="h-auto w-full max-w-xl rounded-lg border border-slate-200"
      />
    </a>
  )
}

function Group({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className={sectionTitleClass}>
        {title}
      </h2>
      {children}
    </section>
  )
}

export function FaqPage() {
  return (
    <section className="flex max-w-3xl flex-col gap-8">
      <PageHeader title="Perguntas frequentes">Respostas rápidas para as dúvidas mais comuns. Nas imagens, o que você precisa clicar aparece destacado em azul.</PageHeader>

      <Group id="faq-importar" title="Importar">
        <Question title="Como importo as minhas vendas?">
          <p>
            Baixe o relatório na Central do Vendedor da Shopee e solte o arquivo na página{' '}
            <Link to="/importar" className={linkClass}>
              Importar
            </Link>
            . O resultado aparece na hora. Na própria página há o passo a passo com imagens de como baixar cada relatório.
          </p>
          <Shot name="importar" alt="Página Importar com a área tracejada “Arraste o relatório aqui ou clique para escolher” destacada em azul" />
        </Question>
        <Question title="Qual a diferença entre o relatório Minha Renda e o de Pedidos?">
          <p>
            <strong>Minha Renda</strong> traz o valor real que caiu na sua carteira, mas só depois que a Shopee libera
            o pagamento.
          </p>
          <p>
            <strong>Pedidos</strong> (Meus Pedidos, Exportar) traz as vendas de hoje, inclusive as que ainda não foram
            pagas, com o lucro estimado pelas taxas que a Shopee informa no arquivo.
          </p>
          <p>O ideal é importar os dois: o de Pedidos para o dia a dia e o Minha Renda de vez em quando.</p>
        </Question>
        <Question title="Importei o mesmo arquivo duas vezes. Os pedidos duplicam?">
          <p>
            Não. Cada pedido é reconhecido pelo número. Reimportar atualiza o que já existe, e o valor real do Minha
            Renda nunca é trocado por uma estimativa do relatório de Pedidos.
          </p>
        </Question>
        <Question title="As vendas de hoje não aparecem. Por quê?">
          <p>
            O Minha Renda só lista pedidos já pagos, e isso costuma levar alguns dias, às vezes mais de duas semanas.
            Importe também o relatório de <strong>Pedidos</strong> para ver as vendas de hoje.
          </p>
        </Question>
        <Question title="Uma venda aparece em um dia diferente do da Shopee. Está errado?">
          <p>
            Não. A tela de renda da Shopee mostra o dia em que o dinheiro foi <strong>liberado</strong>. O Lucro Claro
            mostra o dia em que a venda foi <strong>feita</strong>. Os seis primeiros dígitos do número do pedido
            também podem estar um dia à frente da data da venda.
          </p>
        </Question>
      </Group>

      <Group id="faq-dia-mes" title="Dia e mês">
        <Question title="Onde vejo o lucro da loja desde o começo?">
          <p>
            Na Início, na aba <strong>Desde o início</strong>. Ela soma todos os pedidos que estão no site e mostra o
            lucro total, a conta de tudo e cada mês. O total vale a partir do primeiro relatório que você importou, e o
            site avisa os meses sem pedidos importados no meio do caminho.
          </p>
          <p>
            O valor de compra de cada produto é o cadastrado hoje, também nos meses antigos. O total não desconta o DAS
            do MEI.
          </p>
        </Question>
        <Question title="Como comparar o dia em vez do mês?">
          <p>
            Use o botão <strong>Dia | Mês</strong> no topo. Ele aparece na Início, em Comparar e em Lucro por produto.
            Escolhendo <strong>Dia</strong>, a Início fala de hoje, Comparar vira <strong>Comparar dias</strong> e Lucro
            por produto passa a oferecer Hoje, Ontem e Últimos 7 dias.
          </p>
          <Shot name="dia-mes" alt="Barra do topo com o botão Dia | Mês destacado em azul" />
        </Question>
        <Question title="Por que o site abriu em Dia (ou em Mês)?">
          <p>
            Ele segue o último relatório importado: um relatório com vendas de um dia só abre em Dia, e um mensal abre em
            Mês. Você pode trocar quando quiser.
          </p>
        </Question>
        <Question title="O que significa a barra tracejada e a palavra “parcial”?">
          <p>
            É o mês (ou o dia) que ainda não terminou. Os valores ainda vão crescer, por isso a comparação com o mês
            anterior só aparece depois dos primeiros dias.
          </p>
        </Question>
      </Group>

      <Group id="faq-lucro" title="Lucro e custos">
        <Question title="O que quer dizer “Falta o valor de compra”?">
          <p>
            Você vendeu um produto, mas ainda não disse quanto pagou nele. Sem esse valor o lucro não é calculado. Informe
            na Início, no bloco “Quanto você pagou em cada produto?”, ou em{' '}
            <Link to="/produtos" className={linkClass}>
              Produtos e custos
            </Link>
            . Só precisa fazer uma vez por produto.
          </p>
          <Shot name="valor-compra" alt="Bloco “Quanto você pagou em cada produto?” com o campo Valor de compra e o botão Salvar destacados em azul" />
        </Question>
        <Question title="O lucro é real ou estimado?">
          <p>
            Real nos pedidos do Minha Renda. Nos pedidos do relatório de Pedidos ele é estimado com as taxas do próprio
            arquivo, então fica bem próximo, e é trocado pelo valor real quando você importa o Minha Renda.
          </p>
        </Question>
        <Question title="Meu produto tem versões com preços diferentes. Como cadastro?">
          <p>
            Na lista de produtos, use <strong>Separar versões com preços diferentes</strong>. Dê um nome e um valor de
            compra para cada versão. Se uma versão leva um enfeite que custa R$ 8,00, some esse valor no valor de compra
            dela.
          </p>
          <p>
            O site descobre a versão pelo preço de venda, então as versões precisam ter preços diferentes. Não use
            “Custos extras” para isso, porque eles são descontados em todos os pedidos.
          </p>
          <Shot name="versoes" alt="Produto da lista com o botão “Separar versões com preços diferentes” destacado em azul" />
        </Question>
        <Question title="Como lanço sacola, etiqueta e outros gastos?">
          <p>
            Em{' '}
            <Link to="/produtos?aba=extras" className={linkClass}>
              Custos extras
            </Link>
            , informe quanto cada gasto custa <strong>por pedido</strong>. Se você compra um pacote, divida o preço pela
            quantidade e lance o valor de uma unidade.
          </p>
          <Shot name="custos-extras" alt="Aba Custos extras destacada em azul e, embaixo, o campo Valor por pedido da sacola" />
        </Question>
        <Question title="O que são os “Descontos”?">
          <p>É tudo o que sai da venda antes do lucro: taxas e frete da Shopee, compra dos produtos e custos extras.</p>
        </Question>
      </Group>

      <Group id="faq-mei" title="MEI e metas">
        <Question title="Como o limite do MEI é calculado?">
          <p>
            Pelo que você <strong>vendeu</strong> no ano, e não pelo lucro. O alerta começa em 80% do limite. Você pode
            ajustar o limite e o vencimento do DAS em{' '}
            <Link to="/mei" className={linkClass}>
              Controle MEI
            </Link>
            .
          </p>
        </Question>
        <Question title="A meta do dia aparece zerada. Por quê?">
          <p>
            Ela só conta os pedidos que estão nos arquivos importados. Com o Minha Renda, as vendas de hoje ainda não
            entraram. Importe o relatório de Pedidos para a meta refletir o dia.
          </p>
        </Question>
      </Group>

      <Group id="faq-notas" title="Nota fiscal">
        <Question title="O site emite nota fiscal?">
          <p>
            Não. A{' '}
            <Link to="/notas" className={linkClass}>
              Ficha para notas
            </Link>{' '}
            organiza os dados de cada pedido como na tela da Shopee (clique em um dado para copiar), para você emitir no emissor que já usa. Solte nela o
            relatório de Pedidos (A Enviar).
          </p>
        </Question>
        <Question title="Como guardo o XML das notas e a foto dos produtos?">
          <p>
            Na Ficha para notas, use <strong>Anexar XML da nota</strong> no pedido. Ele passa a aparecer na aba Notas
            guardadas, onde dá para buscar e baixar o arquivo, já com o nome do destinatário. Na aba Emitir, <strong>Baixar todas as notas</strong> junta em um arquivo .zip as notas dos pedidos que estão na tela, numeradas na mesma ordem. A aba Notas guardadas tem o mesmo botão para tudo o que está guardado; para baixar só as de um dia, escolha a data em <strong>Emitidas em</strong>. O botão <strong>Apagar</strong> ao lado apaga de uma vez as notas que estão na tela, depois de você confirmar. O site recusa a nota se o nome, o CPF ou o valor dos produtos não forem os do pedido.
          </p>
          <p>
            Para a foto, clique em <strong>Adicionar foto</strong> ao lado do produto, aqui na ficha ou em{' '}
            <strong>Produtos e custos</strong>. Cada cor tem a sua foto, e ela vale para todos os tamanhos daquela cor.
          </p>
          <p>
            {cloudEnabled
              ? 'Sem conta, as notas ficam só neste navegador. Com conta, elas aparecem em todos os aparelhos em que você entrar. Elas não entram no backup.'
              : 'As notas ficam só neste navegador e não entram no backup.'}{' '}
            Guarde também os arquivos XML originais, porque a lei exige que eles sejam conservados.
          </p>
        </Question>
      </Group>

      <Group id="faq-respostas" title="Respostas às avaliações">
        <Question title="Como uso as respostas prontas?">
          <p>
            Em{' '}
            <Link to="/respostas" className={linkClass}>
              Respostas às avaliações
            </Link>
            , escolha a nota, o que o comprador mandou (só estrelas, texto, foto ou vídeo) e o assunto. O site mostra as
            respostas que servem; clique em <strong>Copiar</strong> e cole na Shopee.
          </p>
          <p>
            O site não lê as suas avaliações, então quem escolhe a situação é você. Preencha o nome da loja e um emoji
            para as respostas saírem com a sua cara. O emoji só aparece nas notas 4 e 5. Confira na Shopee o limite de
            caracteres: cada resposta mostra o seu tamanho.
          </p>
        </Question>
      </Group>

      <Group id="faq-dados" title="Seus dados">
        {cloudEnabled && (
          <Question title="Como funciona a conta?">
            <p>
              Em{' '}
              <Link to="/conta" className={linkClass}>
                Minha conta
              </Link>
              , crie um acesso com e-mail e senha e entre com ele no computador e no celular. Pedidos, produtos, custos,
              taxas, metas, fotos, a lista do dia da Ficha para notas e as notas guardadas passam a ficar na conta e aparecem
              nos dois.
            </p>
            <p>
              A lista do dia e as notas guardadas levam para a conta o nome, o CPF e o endereço dos compradores. A
              lista é trocada quando você carrega outro relatório, e apagar a lista ou uma nota apaga esses dados da conta
              também. Sem entrar, o site continua funcionando só neste navegador.
            </p>
          </Question>
        )}
        <Question title="Meus dados estão seguros?">
          <p>
            {cloudEnabled
              ? 'Sem conta, eles ficam só no seu navegador. Com conta, pedidos, produtos, custos, metas, fotos, a lista do dia e as notas guardadas também ficam no servidor, e só você acessa.'
              : 'Eles ficam só no seu navegador, neste computador. Nada é enviado pela internet.'} O importador não lê nome,
            endereço nem dados de compradores. A única tela que mostra dados de compradores é a Ficha para notas.{' '}
            {cloudEnabled
              ? 'Sem conta, ela só guarda os pedidos em que você anexar o XML da nota. Com conta, guarda também a lista do último relatório.'
              : 'Ela só guarda os pedidos em que você anexar o XML da nota.'}
          </p>
        </Question>
        <Question title="Como levo meus dados para outro computador?">
          <p>
            Em{' '}
            <Link to="/configuracoes" className={linkClass}>
              Configurações
            </Link>
            , baixe um backup, abra o site no outro computador e restaure o arquivo. Faça um backup de vez em quando:
            limpar o navegador apaga os dados.
          </p>
          <Shot name="backup" alt="Tela Configurações com os botões Baixar backup e Restaurar de um backup destacados em azul" />
        </Question>
        <Question title="Como coloco o Lucro Claro na tela inicial do celular?">
          <p>
            No <strong>Android</strong>, abra o site no Chrome, toque nos três pontinhos e escolha{' '}
            <strong>Adicionar à tela inicial</strong> ou <strong>Instalar app</strong>. No <strong>iPhone</strong>, abra no
            Safari, toque em <strong>Compartilhar</strong> e em <strong>Adicionar à Tela de Início</strong>.
          </p>
          <p>
            O celular não enxerga os dados do computador. Para levar os seus, baixe o backup no computador e restaure pelo
            ícone já instalado no celular. Notas guardadas e fotos não vão no backup.
          </p>
        </Question>
        <Question title="Como mudo o meu nome na saudação?">
          <p>Clique no lápis ao lado de “Bom dia” na Início. O nome fica guardado só neste navegador.</p>
          <Shot name="nome" alt="Saudação “Boa noite” com o ícone de lápis destacado em azul" />
        </Question>
      </Group>
    </section>
  )
}

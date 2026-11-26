export default {
    name: 'newsletter',
    title: 'Somaferti News',
    type: 'document',
    fields: [
        {
            name: 'assuntoEmail',
            title: 'Assunto do E-mail',
            type: 'string',
            validation: (Rule) => Rule.required(),
        },
        {
            name: 'edicao',
            title: 'Edição (ex: Abril 2026)',
            type: 'string',
            validation: (Rule) => Rule.required(),
        },
        {
            name: 'tituloIntro',
            title: 'Título da Mensagem Inicial',
            type: 'string',
            initialValue: 'Mensagem da Diretoria',
        },
        {
            name: 'mensagemDiretoria',
            title: 'Texto da Mensagem da Diretoria',
            type: 'text',
            rows: 5,
        },
        // Os 4 Cards do Topo
        {
            name: 'cardsNavegacao',
            title: 'Cards de Navegação (4 cards)',
            type: 'array',
            validation: (Rule) => Rule.max(4),
            of: [
                {
                    type: 'object',
                    fields: [
                        { name: 'titulo', title: 'Título do Card', type: 'string' },
                        { name: 'resumo', title: 'Resumo curto', type: 'string' },
                        { name: 'imagem', title: 'Imagem de Fundo', type: 'image', options: { hotspot: true } },
                        {
                            name: 'linkAncora',
                            title: 'ID da Seção de Destino (ex: #secao-0)',
                            type: 'string',
                        },
                    ],
                },
            ],
        },
        // As Seções de Destaque
        {
            name: 'secoesDestaque',
            title: 'Seções de Destaque',
            type: 'array',
            of: [
                {
                    type: 'object',
                    fields: [
                        { name: 'banner', title: 'Texto da Faixa Laranja (ex: DESTAQUES DO MÊS)', type: 'string' },
                        { name: 'titulo', title: 'Título Grande ao lado da foto', type: 'string' },
                        { name: 'imagem', title: 'Foto do Destaque', type: 'image', options: { hotspot: true } },
                        { name: 'colunaEsquerda', title: 'Texto Coluna Esquerda', type: 'text', rows: 4 },
                        { name: 'colunaDireita', title: 'Texto Coluna Direita', type: 'text', rows: 4 },
                    ],
                },
            ],
        },
        // Seção Colaboradores
        {
            name: 'colaboradores',
            title: 'Seção Colaboradores',
            type: 'object',
            fields: [
                { name: 'banner', title: 'Texto da Faixa Laranja', type: 'string', initialValue: 'DESTAQUES DO MÊS' },
                { name: 'titulo', title: 'Título', type: 'string', initialValue: 'COLABORADORES' },
                { name: 'texto', title: 'Texto sobre os Colaboradores', type: 'text', rows: 5 },
                {
                    name: 'fotos',
                    title: 'Galeria (até 3 fotos)',
                    type: 'array',
                    validation: (Rule) => Rule.max(3),
                    of: [{ type: 'image', options: { hotspot: true } }],
                },
            ],
        },
    ],
}
export default {
    name: 'cabecalho',
    title: 'Configuração do Cabeçalho',
    type: 'document',
    fields: [
        {
            name: 'corFundoCabecalho',
            title: 'Cor de Fundo do Cabeçalho (Ex: #E84E24)',
            type: 'string',
            initialValue: '#E84E24'
        },
        {
            name: 'exibirSelo',
            title: 'Exibir Selo no Cabeçalho?',
            type: 'boolean',
            initialValue: true
        },
        {
            name: 'imagemSelo',
            title: 'Imagem do Selo (ex: Logo GPTW)',
            type: 'image',
            options: { hotspot: true }
        }
    ]
}
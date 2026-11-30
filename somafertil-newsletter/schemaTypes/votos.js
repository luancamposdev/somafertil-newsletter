export default {
    name: 'voto',
    title: 'Voto da Pesquisa',
    type: 'document',
    fields: [
        {
            name: 'opcao',
            title: 'Opção Votada',
            type: 'string'
        },
        {
            name: 'dataHora',
            title: 'Data e Hora',
            type: 'datetime'
        }
    ]
}
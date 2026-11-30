export default {
    name: 'destinatarios',
    title: 'Lista de E-mails (Grupos)',
    type: 'document',
    fields: [
        {
            name: 'emails',
            title: 'E-mails para Disparo',
            type: 'array',
            of: [{ type: 'string' }],
            validation: (Rule) => Rule.unique()
        }
    ]
}
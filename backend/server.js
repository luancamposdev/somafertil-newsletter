require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Serve os arquivos estáticos da pasta frontend
app.use(express.static(path.join(__dirname, '../frontend')));

// Lista de segurança caso o Sanity não retorne destinatários
const GRUPOS_LOCAWEB = [
    'salvador.campos@somafertilcaminhoes.com.br',
    'munielly.cardoso@somafertilcaminhoes.com.br',
    'fabricia.damacena@somafertilcaminhoes.com.br',
    'fabianorg12@gmail.com'
];

// Rota para Envio de E-mail via API HTTP da Brevo (Lê destinatários do Sanity ou lista fixa com validação)
app.post('/enviar-email', async (req, res) => {
    const { assunto, html } = req.body;

    if (!assunto || !html) {
        return res.status(400).json({ erro: 'Assunto e conteúdo HTML são obrigatórios.' });
    }

    try {
        // Busca a lista de e-mails cadastrada no Sanity dinamicamente
        const query = encodeURIComponent(`*[_type == "destinatarios"] | order(_updatedAt desc)[0].emails`);
        const sanityUrl = `https://${process.env.SANITY_PROJECT_ID}.api.sanity.io/v2021-10-21/data/query/${process.env.SANITY_DATASET}?query=${query}`;

        const sanityRes = await fetch(sanityUrl);
        const { result: listaSanity } = await sanityRes.json();

        // Seleciona o Sanity se houver itens válidos, senão usa a lista fixa
        let destinatarios = (listaSanity && Array.isArray(listaSanity) && listaSanity.length > 0)
            ? listaSanity
            : GRUPOS_LOCAWEB;

        // Limpa e filtra para garantir que apenas strings de e-mail válidas sejam enviadas no bcc
        destinatarios = destinatarios
            .filter(email => typeof email === 'string' && email.trim() !== '')
            .map(email => email.trim());

        if (destinatarios.length === 0) {
            return res.status(400).json({ sucesso: false, mensagem: 'Nenhum destinatário válido encontrado para o envio.' });
        }

        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'api-key': process.env.BREVO_API_KEY,
                'content-type': 'application/json'
            },
            body: JSON.stringify({
                sender: {
                    name: 'Somafertil News',
                    email: process.env.EMAIL_USER
                },
                to: [
                    { email: process.env.EMAIL_USER }
                ],
                bcc: destinatarios.map(email => ({ email })),
                subject: assunto,
                htmlContent: html
            })
        });

        const data = await response.json();

        if (response.ok) {
            console.log(`E-mail disparado via Brevo para ${destinatarios.length} destinatários! ID:`, data.messageId);
            res.json({ sucesso: true, mensagem: `Newsletter enviada com sucesso para ${destinatarios.length} destinatário(s)!` });
        } else {
            console.error('Erro na API da Brevo:', data);
            res.status(500).json({ sucesso: false, mensagem: 'Falha ao enviar e-mail pela Brevo. Verifique os logs.' });
        }
    } catch (error) {
        console.error('Erro de conexão ao enviar e-mail:', error);
        res.status(500).json({ sucesso: false, mensagem: 'Erro interno ao conectar com o serviço de e-mail.' });
    }
});

// Rota para Registrar a Pesquisa de Satisfação direto no Sanity
app.post('/votar', async (req, res) => {
    const { voto } = req.body;

    if (!voto) {
        return res.status(400).json({ sucesso: false, mensagem: 'Voto inválido.' });
    }

    try {
        const mutation = {
            mutations: [
                {
                    create: {
                        _type: 'voto',
                        opcao: voto,
                        dataHora: new Date().toISOString()
                    }
                }
            ]
        };

        const response = await fetch(`https://${process.env.SANITY_PROJECT_ID}.api.sanity.io/v2021-10-21/data/mutate/${process.env.SANITY_DATASET}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.SANITY_API_TOKEN}`
            },
            body: JSON.stringify(mutation)
        });

        if (response.ok) {
            console.log(`📊 Voto registrado no Sanity: [ ${voto} ]`);
            res.json({ sucesso: true, mensagem: `Obrigado! Seu voto "${voto}" foi registrado com sucesso.` });
        } else {
            const erroSanity = await response.json();
            console.error('Erro Sanity:', erroSanity);
            res.status(500).json({ sucesso: false, mensagem: 'Erro ao gravar voto no banco de dados.' });
        }
    } catch (error) {
        console.error('Erro na requisição de voto:', error);
        res.status(500).json({ sucesso: false, mensagem: 'Erro interno no servidor.' });
    }
});

// Rota para Visualizar a Contagem de Votos direto do Sanity
app.get('/resultados', async (req, res) => {
    const query = encodeURIComponent(`{
        "gostei": count(*[_type == "voto" && opcao == "Gostei!"]),
        "maisOuMenos": count(*[_type == "voto" && opcao == "Mais ou menos"]),
        "naoGostei": count(*[_type == "voto" && opcao == "Não Gostei"])
    }`);

    const url = `https://${process.env.SANITY_PROJECT_ID}.api.sanity.io/v2021-10-21/data/query/${process.env.SANITY_DATASET}?query=${query}`;

    try {
        const resposta = await fetch(url, {
            headers: {
                'Authorization': `Bearer ${process.env.SANITY_API_TOKEN}`
            }
        });
        const { result } = await resposta.json();

        const gostei = result?.gostei || 0;
        const maisOuMenos = result?.maisOuMenos || 0;
        const naoGostei = result?.naoGostei || 0;

        res.send(`
            <!DOCTYPE html>
            <html lang="pt-BR">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Resultados - Pesquisa de Satisfação</title>
                <style>
                    body { font-family: 'Segoe UI', Arial, sans-serif; background: #FCEEE8; color: #333; text-align: center; padding-top: 50px; }
                    .card { background: #fff; max-width: 500px; margin: 0 auto; padding: 30px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
                    h1 { color: #E84E24; }
                    .voto-item { font-size: 18px; margin: 15px 0; display: flex; justify-content: space-between; padding: 10px 20px; background: #DFE4E8; border-radius: 6px; }
                    .voto-item span { font-weight: bold; color: #0056A3; }
                    a { display: inline-block; margin-top: 20px; color: #E84E24; text-decoration: none; font-weight: bold; }
                </style>
            </head>
            <body>
                <div class="card">
                    <h1>📊 Contagem de Votos</h1>
                    <p>Resultados da Pesquisa de Satisfação - Somafertil News</p>
                    <br>
                    <div class="voto-item">👍 Gostei!: <span>${gostei} votos</span></div>
                    <div class="voto-item">😐 Mais ou menos: <span>${maisOuMenos} votos</span></div>
                    <div class="voto-item">👎 Não Gostei: <span>${naoGostei} votos</span></div>
                    <br>
                    <a href="/">← Voltar para a Newsletter</a>
                </div>
            </body>
            </html>
        `);
    } catch (error) {
        console.error('Erro ao buscar resultados no Sanity:', error);
        res.status(500).send('<h2>Erro ao carregar a contagem de votos do Sanity.</h2>');
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor unificado rodando na porta ${PORT}`);
});
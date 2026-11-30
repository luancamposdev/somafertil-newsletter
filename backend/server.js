require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Serve o frontend junto
app.use(express.static(path.join(__dirname, '../frontend')));

// Configura o SMTP da Locaweb
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: true,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const GRUPOS_LOCAWEB = [
    'salvador.campos@somafertilcaminhoes.com.br',
    // 'munielly.cardoso@somafertilcaminhoes.com.br',
    // 'fabricia.damacena@somafertilcaminhoes.com.br',
    // 'fabianorg12@gmail.com'
];

// Caminho para o arquivo onde os votos serão salvos
const ARQUIVO_VOTOS = path.join(__dirname, 'votos.json');

// Função para carregar os votos salvos ou iniciar zerado
function carregarVotos() {
    try {
        if (fs.existsSync(ARQUIVO_VOTOS)) {
            const dados = fs.readFileSync(ARQUIVO_VOTOS, 'utf8');
            return JSON.parse(dados);
        }
    } catch (error) {
        console.error('Erro ao ler arquivo de votos:', error);
    }
    return {
        "Gostei!": 0,
        "Mais ou menos": 0,
        "Não Gostei": 0
    };
}

// Função para salvar os votos no arquivo
function salvarVotos(votos) {
    try {
        fs.writeFileSync(ARQUIVO_VOTOS, JSON.stringify(votos, null, 2), 'utf8');
    } catch (error) {
        console.error('Erro ao salvar arquivo de votos:', error);
    }
}

let contagemVotos = carregarVotos();

// Rota para Envio de E-mail via Locaweb
app.post('/enviar-email', async (req, res) => {
    const { assunto, html } = req.body;

    if (!assunto || !html) {
        return res.status(400).json({ erro: 'Assunto e conteúdo HTML são obrigatórios.' });
    }

    try {
        const info = await transporter.sendMail({
            from: `"Somafertil News" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER,
            bcc: GRUPOS_LOCAWEB.join(', '),
            subject: assunto,
            html: html,
        });

        console.log('E-mail disparado! ID:', info.messageId);
        res.json({ sucesso: true, mensagem: 'Newsletter enviada com sucesso para os grupos!' });
    } catch (error) {
        console.error('Erro no envio Locaweb:', error);
        res.status(500).json({ sucesso: false, mensagem: 'Falha ao enviar e-mail. Verifique o terminal.' });
    }
});

// Rota para Registrar a Pesquisa de Satisfação
// Rota para Registrar a Pesquisa de Satisfação direto no Sanity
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
            console.log(`📊 Voto registrado com sucesso no Sanity: [ ${voto} ]`);
            res.json({ sucesso: true, mensagem: `Obrigado! Seu voto "${voto}" foi registrado com sucesso.` });
        } else {
            res.status(500).json({ sucesso: false, mensagem: 'Erro ao gravar voto no banco de dados.' });
        }
    } catch (error) {
        console.error('Erro na requisição de voto:', error);
        res.status(500).json({ sucesso: false, mensagem: 'Erro interno no servidor.' });
    }
});

// Rota para Visualizar a Contagem de Votos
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
    console.log(`🚀 Servidor unificado rodando em: http://localhost:${PORT}`);
    console.log(`📈 Página de resultados disponível em: http://localhost:${PORT}/resultados`);
});
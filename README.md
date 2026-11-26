# 🌿 Somafertil News - Sistema de Newsletter Interna

Sistema unificado de comunicação interna da **Somafertil**, desenvolvido para gerenciar, visualizar e disparar boletins informativos dinâmicos integrados com **Sanity CMS**, backend em **Node.js/Express** (com envio via SMTP da Locaweb) e portal interativo com pesquisa de satisfação em tempo real.

---

## 🚀 Tecnologias Utilizadas

* **Frontend:** HTML5, CSS3 (inline otimizado para clientes de e-mail), JavaScript (Vanilla).
* **Backend:** Node.js, Express, Nodemailer, CORS, File System (`fs`).
* **CMS:** Sanity CMS (para gestão de conteúdo em tempo real).
* **Infraestrutura de E-mail:** SMTP SSL (Locaweb - porta 465).

---

## 📂 Estrutura do Projeto

```text
somafertil-newsletter/
├── backend/
│   ├── server.js          # Servidor Express, rotas de envio e votos
│   ├── votos.json         # Persistência local dos votos da pesquisa
│   ├── package.json       # Dependências do backend
│   └── .env               # Variáveis de ambiente (Configurado localmente)
└── frontend/
    └── index.html         # Painel de controle, preview e interface web
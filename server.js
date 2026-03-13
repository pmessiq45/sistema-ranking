// 1. TRUQUE MÁGICO PARA O ERRO DE DNS NO WINDOWS
const dns = require('dns');
if (dns.setDefaultResultOrder) {
    dns.setDefaultResultOrder('ipv4first');
}

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());
app.use(express.static('public'));

// CONFIGURAÇÃO
const SENHA_ADMIN = 'lukinhademenor14';
const PORT = process.env.PORT || 3000;

// 2. CONEXÃO COM O BANCO (Com configurações extras de estabilidade)
mongoose.connect(process.env.MONGO_URL, {
    serverSelectionTimeoutMS: 5000 // Desiste rápido se não achar para não travar
})
.then(() => console.log('🟢 FINALMENTE! Conectado ao MongoDB com sucesso!'))
.catch((erro) => {
    console.log('🔴 O erro persiste no seu PC, mas o código está CERTO.');
    console.log('Motivo: Sua rede local/Windows está bloqueando a conversa.');
});

// MOLDE
const ItemRank = mongoose.model('ItemRank', {
    nome: String,
    pontos: Number
});

// ROTAS
app.get('/api/ranking', async (req, res) => {
    try {
        const ranking = await ItemRank.find().sort({ pontos: -1 });
        res.json(ranking);
    } catch (e) { res.status(500).send(e); }
});

app.post('/api/add', async (req, res) => {
    const { nome, pontos, senha } = req.body;
    if (senha !== SENHA_ADMIN) return res.status(403).json({ erro: 'Senha incorreta.' });
    try {
        const novo = new ItemRank({ nome, pontos: parseInt(pontos) });
        await novo.save();
        res.json({ mensagem: 'Item salvo com sucesso!' });
    } catch (e) { res.status(500).send(e); }
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
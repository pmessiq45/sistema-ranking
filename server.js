require('dotenv').config(); // 1. Carrega o link secreto do seu arquivo .env
const express = require('express');
const mongoose = require('mongoose'); // 2. Importa a ferramenta do Banco de Dados

const app = express();
app.use(express.json());
app.use(express.static('public'));

// 3. Configuração da sua senha de admin (pode manter a sua!)
const SENHA_ADMIN = 'lukinhasafado';

// 4. Conectando ao Banco de Dados usando o link do seu arquivo .env
mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log('🟢 Conectado ao MongoDB com sucesso!'))
    .catch((erro) => console.log('🔴 Erro ao conectar no MongoDB:', erro));

// 5. Criando o "Molde" do banco (Isso substitui o let ranking = [])
const ItemRank = mongoose.model('ItemRank', {
    nome: String,
    pontos: Number
});

// ROTA 1: Buscar do Banco de Dados
app.get('/api/ranking', async (req, res) => {
    try {
        const ranking = await ItemRank.find().sort({ pontos: -1 });
        res.json(ranking);
    } catch (erro) {
        res.status(500).json({ erro: 'Erro ao buscar dados' });
    }
});

// ROTA 2: Salvar no Banco de Dados
app.post('/api/add', async (req, res) => {
    const { nome, pontos, senha } = req.body;
    
    if (senha !== SENHA_ADMIN) {
        return res.status(403).json({ erro: 'Acesso negado. Senha incorreta.' });
    }
    
    try {
        const novoItem = new ItemRank({ nome: nome, pontos: parseInt(pontos) });
        await novoItem.save(); // Salva na internet!
        res.json({ mensagem: 'Item adicionado com sucesso ao MongoDB!' });
    } catch (erro) {
        res.status(500).json({ erro: 'Erro ao salvar no banco.' });
    }
});

// ROTA 3: Editar item (Opcional, mas deixei pronto para você)
app.put('/api/update/:id', async (req, res) => {
    const { nome, pontos, senha } = req.body;
    if (senha !== SENHA_ADMIN) return res.status(403).json({ erro: 'Senha incorreta.' });
    try {
        await ItemRank.findByIdAndUpdate(req.params.id, { nome, pontos: parseInt(pontos) });
        res.json({ mensagem: 'Item atualizado!' });
    } catch (erro) {
        res.status(500).json({ erro: 'Erro ao atualizar' });
    }
});

app.listen(3000, () => {
    console.log('🚀 Servidor rodando! Acesse: http://localhost:3000');
});
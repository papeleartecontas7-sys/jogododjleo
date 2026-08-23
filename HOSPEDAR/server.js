// ============================================================
// DJ LEO VS RONILDO - SERVIDOR COMPLETO EM UM ÚNICO ARQUIVO
// ============================================================

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================================
// CONFIGURAÇÕES
// ============================================================
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// ============================================================
// ARQUIVO DE DADOS
// ============================================================
const DATA_FILE = path.join(__dirname, 'data', 'ranking.json');

// Garantir que a pasta data existe
if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'));
}

// Criar arquivo se não existir
if (!fs.existsSync(DATA_FILE)) {
    const initialData = {
        players: {
            dinho: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 },
            ronildo: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 },
            leo: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 },
            julin: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 },
            meninoceu: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 },
            jeguin: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 },
            lionel: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 },
            ciaz: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 }
        }
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
}

// ============================================================
// FUNÇÕES DE LEITURA/ESCRITA
// ============================================================
function readData() {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Erro ao ler dados:', error);
        return null;
    }
}

function writeData(data) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        console.error('Erro ao salvar dados:', error);
        return false;
    }
}

// ============================================================
// ROTAS DA API
// ============================================================

// GET /api/ranking - Buscar todos os dados
app.get('/api/ranking', (req, res) => {
    const data = readData();
    if (data) {
        res.json(data);
    } else {
        res.status(500).json({ error: 'Erro ao ler dados' });
    }
});

// POST /api/ranking - Salvar dados de um jogador
app.post('/api/ranking', (req, res) => {
    const { playerId, bestPhase, bestTime, gamesPlayed } = req.body;
    
    if (!playerId) {
        return res.status(400).json({ error: 'playerId é obrigatório' });
    }
    
    const data = readData();
    if (!data) {
        return res.status(500).json({ error: 'Erro ao ler dados' });
    }
    
    if (!data.players[playerId]) {
        data.players[playerId] = { bestPhase: 0, bestTime: 999, gamesPlayed: 0 };
    }
    
    if (bestPhase !== undefined) {
        data.players[playerId].bestPhase = bestPhase;
    }
    if (bestTime !== undefined) {
        data.players[playerId].bestTime = bestTime;
    }
    if (gamesPlayed !== undefined) {
        data.players[playerId].gamesPlayed = gamesPlayed;
    }
    
    if (writeData(data)) {
        res.json({ success: true, data: data.players[playerId] });
    } else {
        res.status(500).json({ error: 'Erro ao salvar dados' });
    }
});

// POST /api/ranking/update - Atualizar fase e tempo
app.post('/api/ranking/update', (req, res) => {
    const { playerId, phase, time } = req.body;
    
    if (!playerId) {
        return res.status(400).json({ error: 'playerId é obrigatório' });
    }
    
    const data = readData();
    if (!data) {
        return res.status(500).json({ error: 'Erro ao ler dados' });
    }
    
    if (!data.players[playerId]) {
        data.players[playerId] = { bestPhase: 0, bestTime: 999, gamesPlayed: 0 };
    }
    
    const player = data.players[playerId];
    let updated = false;
    
    if (phase > player.bestPhase || 
        (phase === player.bestPhase && time < player.bestTime)) {
        player.bestPhase = phase;
        player.bestTime = time;
        player.gamesPlayed = (player.gamesPlayed || 0) + 1;
        updated = true;
    }
    
    if (writeData(data)) {
        res.json({ 
            success: true, 
            updated: updated,
            data: player,
            message: updated ? 'Recorde atualizado!' : 'Nenhum recorde batido'
        });
    } else {
        res.status(500).json({ error: 'Erro ao salvar dados' });
    }
});

// POST /api/ranking/reset - Resetar todos os dados
app.post('/api/ranking/reset', (req, res) => {
    const initialData = {
        players: {
            dinho: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 },
            ronildo: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 },
            leo: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 },
            julin: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 },
            meninoceu: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 },
            jeguin: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 },
            lionel: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 },
            ciaz: { bestPhase: 0, bestTime: 999, gamesPlayed: 0 }
        }
    };
    
    if (writeData(initialData)) {
        res.json({ success: true, message: 'Dados resetados com sucesso!' });
    } else {
        res.status(500).json({ error: 'Erro ao resetar dados' });
    }
});

// ============================================================
// SERVER O HTML PRINCIPAL (INDEX)
// ============================================================
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// ============================================================
// INICIAR SERVIDOR
// ============================================================
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📁 Dados salvos em: ${DATA_FILE}`);
    console.log(`🌐 Acesse: http://localhost:${PORT}`);
});
const express = require('express');
const cors = require('cors');
const app = express();

// InfinityFree'den gelen isteklere izin ver
app.use(cors());
app.use(express.json());

// Odaları hafızada tutacağız
let rooms = {};

// Sadece aktif sunucu olduğunu göstermek için
app.get('/', (req, res) => {
    res.send("Story Party Lobby Server Calisiyor!");
});

// 1. Oda Listesini Getir
app.get('/rooms', (req, res) => {
    const now = Date.now();
    // Son 10 saniyede sinyal göndermiş odaları listele
    const activeRooms = Object.values(rooms).filter(r => now - r.lastSeen < 10000);
    res.json(activeRooms);
});

// 2. Oda Kaydet (Ben buradayım sinyali)
app.post('/register', (req, res) => {
    const { id, host, count } = req.body;
    
    if (!id || !host) return res.status(400).send("Eksik bilgi");

    rooms[id] = {
        id,
        host,
        count: count || 1,
        lastSeen: Date.now()
    };
    console.log(`Oda güncellendi: ${host} (${id})`);
    res.send({ success: true });
});

// Temizlikçi: 15 saniyedir ses vermeyen odaları sil
setInterval(() => {
    const now = Date.now();
    for (const id in rooms) {
        if (now - rooms[id].lastSeen > 15000) {
            delete rooms[id];
        }
    }
}, 5000);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Lobby Server port ${PORT}`));

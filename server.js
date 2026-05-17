const express = require('express');
const app = express();
app.use(express.json());
let apiCallCount = 0;

// API que registra quantas vezes foi chamada
app.get('/usuario/me', (req, res) => {
  apiCallCount++;
  res.json({ id: 1, nome: 'Ana', email: 'ana@ex.com', chamadas: apiCallCount });
});

app.get('/call-count', (req, res) => res.json({ apiCallCount }));

// BUG: 5 componentes fazem GET /usuario/me simultâneos = 5 requests
// TODO: implementar deduplication — apenas 1 request real, outros esperam a mesma Promise

async function getUsuarioSemDedup() {
  const r = await fetch('http://localhost:3000/usuario/me');
  return r.json();
}

app.get('/teste-sem-dedup', async (req, res) => {
  apiCallCount = 0;
  const [u1, u2, u3, u4, u5] = await Promise.all([
    getUsuarioSemDedup(), getUsuarioSemDedup(), getUsuarioSemDedup(),
    getUsuarioSemDedup(), getUsuarioSemDedup(),
  ]);
  res.json({ chamadas: apiCallCount, u1 }); // chamadas deve ser 5
});

// TODO: GET /teste-com-dedup deve fazer apenas 1 chamada real

app.listen(3000);

import app from './app';

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {
  console.log(`[AlphaMind AI] Server is successfully running on port ${PORT}`);
  console.log(`[AlphaMind AI] SSE Stream Endpoint: http://localhost:${PORT}/api/stream/research`);
});

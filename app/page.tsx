export default function Home() {
  return (
    <main style={{ padding: '2rem' }}>
      <h1>Agentic Coding API</h1>
      <p>Welcome to the API server. Use the endpoints below:</p>
      <ul>
        <li>GET /api/health - Health check</li>
        <li>GET /api/status - API status</li>
      </ul>
    </main>
  );
}

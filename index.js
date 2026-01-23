// Import and run the server from the server directory
import('./server/server.js').catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

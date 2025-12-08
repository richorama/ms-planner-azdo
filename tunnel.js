const localtunnel = require('localtunnel');

async function createTunnel() {
  try {
    const tunnel = await localtunnel({ port: 3000 });
    
    console.log('\n🌐 Public URL created:');
    console.log(`   ${tunnel.url}/events`);
    console.log('\n✅ Copy this URL to your .env file as WEBHOOK_URL\n');
    
    tunnel.on('close', () => {
      console.log('\n❌ Tunnel closed');
      process.exit(0);
    });

    // Keep the process running
    process.on('SIGINT', () => {
      console.log('\n👋 Closing tunnel...');
      tunnel.close();
    });

  } catch (err) {
    console.error('❌ Error creating tunnel:', err.message);
    process.exit(1);
  }
}

createTunnel();

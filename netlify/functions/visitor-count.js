exports.handler = async function (event, context) {
  try {
    // Proxy CountAPI server-side to avoid client-side blocking (adblock/CORS)
    const res = await fetch('https://api.countapi.xyz/hit/satyajit-portfolio/main');
    const data = await res.json();

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache'
      },
      body: JSON.stringify({ value: data.value })
    };
  } catch (err) {
    console.error('visitor-count error', err);
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: 'Count error' })
    };
  }
};

const axios = require('axios');
const Stock = require('../models/Stock');

const TSX_STOCKS = [
  { ticker: 'RY', company: 'Royal Bank of Canada', finnhub: 'RY' },
  { ticker: 'TD', company: 'TD Bank', finnhub: 'TD' },
  { ticker: 'SHOP', company: 'Shopify', finnhub: 'SHOP' },
  { ticker: 'BMO', company: 'Bank of Montreal', finnhub: 'BMO' },
  { ticker: 'ENB', company: 'Enbridge', finnhub: 'ENB' },
  { ticker: 'AEM', company: 'Agnico Eagle Mines', finnhub: 'AEM' },
  { ticker: 'CM', company: 'CIBC', finnhub: 'CM' },
  { ticker: 'BNS', company: 'Scotiabank', finnhub: 'BNS' },
  { ticker: 'CNQ', company: 'Canadian Natural Resources', finnhub: 'CNQ' },
  { ticker: 'SU', company: 'Suncor Energy', finnhub: 'SU' },
];

const fetchAndUpdatePrices = async () => {
  const apiKey = process.env.FINNHUB_API_KEY;

  if (!apiKey || apiKey === 'your_key_here' || apiKey === 'your_finnhub_api_key_here') {
    console.log('⚠️  No Finnhub API key — using mock prices');
    await seedMockPrices();
    return;
  }

  console.log('🔄 Fetching real prices from Finnhub...');
  let successCount = 0;

  for (const stock of TSX_STOCKS) {
    try {
      const { data } = await axios.get('https://finnhub.io/api/v1/quote', {
        params: { symbol: stock.finnhub, token: apiKey }
      });

      console.log(`${stock.ticker}: c=${data.c} pc=${data.pc}`);

      if (data.c && data.c > 0) {
        await Stock.findOneAndUpdate(
          { ticker: stock.ticker },
          {
            company: stock.company,
            currentPrice: data.c,
            previousClose: data.pc,
            change: parseFloat((data.c - data.pc).toFixed(2)),
            changePercent: parseFloat((((data.c - data.pc) / data.pc) * 100).toFixed(2)),
            lastUpdated: new Date(),
          },
          { upsert: true, returnDocument: 'after' }
        );
        successCount++;
      } else {
        console.log(`⚠️  No data for ${stock.ticker} — using mock`);
        await seedMockForOne(stock);
      }
    } catch (err) {
      console.error(`❌ Failed to fetch ${stock.ticker}:`, err.message);
    }
  }
  console.log(`📈 Updated ${successCount}/${TSX_STOCKS.length} stocks at ${new Date().toLocaleTimeString()}`);
};

const seedMockForOne = async (stock) => {
  const mockPrices = {
    RY: 132.50, TD: 78.20, SHOP: 95.40, BMO: 188.30, ENB: 55.80,
    AEM: 88.60, CM: 62.10, BNS: 58.90, CNQ: 42.30, SU: 51.70
  };
  const base = mockPrices[stock.ticker];
  const fluctuation = parseFloat(((Math.random() - 0.5) * 2).toFixed(2));
  await Stock.findOneAndUpdate(
    { ticker: stock.ticker },
    {
      company: stock.company,
      currentPrice: parseFloat((base + fluctuation).toFixed(2)),
      previousClose: base,
      change: fluctuation,
      changePercent: parseFloat(((fluctuation / base) * 100).toFixed(2)),
      lastUpdated: new Date(),
    },
    { upsert: true, returnDocument: 'after' }
  );
};

const seedMockPrices = async () => {
  for (const stock of TSX_STOCKS) {
    await seedMockForOne(stock);
  }
  console.log('📈 Mock stock prices updated');
};

const startPriceFetcher = () => {
  fetchAndUpdatePrices();
  setInterval(fetchAndUpdatePrices, 10000);
  console.log('📊 Stock price fetcher started');
};

module.exports = { startPriceFetcher, TSX_STOCKS };
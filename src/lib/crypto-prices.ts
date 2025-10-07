// Crypto price service using CoinGecko API (free tier)
// For production, consider using a paid API for better rate limits

export interface CryptoPrice {
  symbol: string
  price: number
  change_24h: number
  market_cap: number
  volume_24h: number
}

export interface CoinGeckoResponse {
  id: string
  symbol: string
  name: string
  current_price: number
  price_change_percentage_24h: number
  market_cap: number
  total_volume: number
}

// Map common crypto symbols to CoinGecko IDs
const SYMBOL_TO_ID: Record<string, string> = {
  'BTC': 'bitcoin',
  'ETH': 'ethereum',
  'ADA': 'cardano',
  'DOT': 'polkadot',
  'LINK': 'chainlink',
  'LTC': 'litecoin',
  'BCH': 'bitcoin-cash',
  'XRP': 'ripple',
  'DOGE': 'dogecoin',
  'SHIB': 'shiba-inu',
  'MATIC': 'matic-network',
  'AVAX': 'avalanche-2',
  'SOL': 'solana',
  'ATOM': 'cosmos',
  'NEAR': 'near',
  'FTM': 'fantom',
  'ALGO': 'algorand',
  'VET': 'vechain',
  'ICP': 'internet-computer',
  'FIL': 'filecoin',
  'TRX': 'tron',
  'EOS': 'eos',
  'XLM': 'stellar',
  'XTZ': 'tezos',
  'AAVE': 'aave',
  'UNI': 'uniswap',
  'SUSHI': 'sushi',
  'CRV': 'curve-dao-token',
  'COMP': 'compound-governance-token',
  'YFI': 'yearn-finance',
  'SNX': 'havven',
  'MKR': 'maker',
  'BAT': 'basic-attention-token',
  'ZRX': '0x',
  'KNC': 'kyber-network-crystal',
  'REN': 'republic-protocol',
  'LRC': 'loopring',
  'BAND': 'band-protocol',
  'NMR': 'numeraire',
  'STORJ': 'storj',
  'REP': 'augur',
  'ZEC': 'zcash',
  'DASH': 'dash',
  'XMR': 'monero',
  'ETC': 'ethereum-classic',
  'NEO': 'neo',
  'QTUM': 'qtum',
  'WAVES': 'waves',
  'ICX': 'icon',
  'ONT': 'ontology',
  'ZIL': 'zilliqa',
  'IOST': 'iostoken',
  'THETA': 'theta-token',
  'OMG': 'omisego',
  'KSM': 'kusama',
  'GRT': 'the-graph',
  'ENJ': 'enjincoin',
  'MANA': 'decentraland',
  'SAND': 'the-sandbox',
  'AXS': 'axie-infinity',
  'CHZ': 'chiliz',
  'FLOW': 'flow',
  'ROSE': 'oasis-network',
  'HARMONY': 'harmony',
  'ONE': 'harmony',
  'CELO': 'celo',
  'KAVA': 'kava',
  'RUNE': 'thorchain',
  'CAKE': 'pancakeswap-token',
  'BAKE': 'bakerytoken',
  'AUTO': 'auto',
  'BUNNY': 'pancakebunny',
  'ALPHA': 'alpha-finance',
  'TLM': 'alien-worlds',
  'TLOS': 'telos',
  'WAXP': 'wax',
  'WAX': 'wax'
}

export async function getCryptoPrices(symbols: string[]): Promise<CryptoPrice[]> {
  try {
    // Convert symbols to CoinGecko IDs
    const coinIds = symbols
      .map(symbol => SYMBOL_TO_ID[symbol.toUpperCase()])
      .filter(Boolean)
      .join(',')

    if (!coinIds) {
      return []
    }

    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${coinIds}&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=24h`
    )

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data: CoinGeckoResponse[] = await response.json()

    return data.map(coin => ({
      symbol: coin.symbol.toUpperCase(),
      price: coin.current_price,
      change_24h: coin.price_change_percentage_24h || 0,
      market_cap: coin.market_cap || 0,
      volume_24h: coin.total_volume || 0
    }))
  } catch (error) {
    console.error('Error fetching crypto prices:', error)
    return []
  }
}

export async function getCryptoPrice(symbol: string): Promise<CryptoPrice | null> {
  const prices = await getCryptoPrices([symbol])
  return prices[0] || null
}

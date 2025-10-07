import { NextRequest, NextResponse } from 'next/server'
import { getCryptoPrices } from '@/lib/crypto-prices'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const symbols = searchParams.get('symbols')
    
    if (!symbols) {
      return NextResponse.json({ error: 'Symbols parameter is required' }, { status: 400 })
    }

    const symbolArray = symbols.split(',').map(s => s.trim().toUpperCase())
    const prices = await getCryptoPrices(symbolArray)

    return NextResponse.json({ prices })
  } catch (error) {
    console.error('Error in crypto prices API:', error)
    return NextResponse.json(
      { error: 'Failed to fetch crypto prices' },
      { status: 500 }
    )
  }
}

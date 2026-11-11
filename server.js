import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import YahooFinance from 'yahoo-finance2';

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const port = 3000

const yahooFinance = new YahooFinance();

// serves everything in /public (index.html, script.js, css, etc.)
app.use(express.static(path.join(__dirname, 'public')))

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'), (error) => {
        if (error && !res.headersSent) {
            res.status(404).send('error brah dish not good')
        }
    })
})


app.use(express.json())

app.post('/api/stock_history', async (req, res) => {
    // anything here runs on the server only
    console.log('backend ran with:', req.body)
    let ticker = req.body.ticker
    let period = req.body.period
    let interval = req.body.interval
    const result = await getStockHistory(ticker, period, interval)
    res.json({ ok: true, result })
})

async function getStockHistory(ticker, period, interval) { // period formatted YYYY-MM-DD

  const history = await yahooFinance.chart(ticker, {
    period1: period,
    interval: interval,
  });
  console.log(history.quotes.slice(0, 3));

  return history

//   // 3. Search for tickers
//   const searchResults = await yahooFinance.search('Nvidia');
//   console.log(searchResults.quotes[0]);
}



app.listen(port, (error) => {
    if (error) {
        console.log('Something went oopsie poopsies', error)
    } else {
        console.log('server listening on port ' + port)
        console.log('http://localhost:' + port)
    }
})
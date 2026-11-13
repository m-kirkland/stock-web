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
    const ticker = req.body.ticker
    const period = req.body.period
    const interval = req.body.interval
    const result = await getStockHistory(ticker, period, interval)
    res.json({ ok: true, result })
})

app.post('/api/search_for', async (req, res) => {
    console.log('searching for:', req.body)
    const query = req.body.query
    const results = await searchFor(query)
    res.json({ ok: true, results })
})

async function searchFor(query) {
    const results = await yahooFinance.search(query, {
        newsCount: 0, 
        enableFuzzyQuery: true
    })
    console.log(results)
    return results
}

async function getStockHistory(ticker, period, interval) { // period formatted YYYY-MM-DD

    const history = await yahooFinance.chart(ticker, {
        period1: period,
        interval: interval,
    });
    console.log('history for', ticker, 'parsed');

    return history
}



app.listen(port, (error) => {
    if (error) {
        console.log('Something went oopsie poopsies', error)
    } else {
        console.log('server listening on port ' + port)
        console.log('http://localhost:' + port)
    }
})
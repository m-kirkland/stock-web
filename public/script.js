const button = document.getElementById('button')
const tickerField = document.getElementById('tickerField')
const periodField = document.getElementById('periodField')
const intervalField = document.getElementById('intervalField')
const responseField = document.getElementById('response')

async function clicked() {
    try {
        const response = await fetch('/api/stock_history', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                ticker: tickerField.value,
                period: periodField.value,
                interval : intervalField.value
             })
        })
        const data = await response.json()
        responseField.textContent = data.result.quotes.slice(0, 3)
    } catch (error) {
        console.error('request failed', error)
    }
}

button.addEventListener('click', clicked)
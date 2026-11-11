const button = document.getElementById('button')
const tickerField = document.getElementById('tickerField')
const periodField = document.getElementById('periodField')
const intervalField = document.getElementById('intervalField')
const responseField = document.getElementById('response')
const loadingAnim = document.getElementById('loadingAnim')
const graphDiv = document.getElementById('graphDiv')

async function fetch_history() {
    loadingAnim.style.display = "block"
    graphDiv.textContent = ""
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
        loadingAnim.style.display = "none"
        display_graph(data.result.quotes)
    } catch (error) {
        console.error('request failed', error)
    }
}

function display_graph(history) {

    var trace1 = {
        x: history.map(item => item.date),
        close: history.map(item => item.close),
        decreasing: {line: {color: '#7F7F7F'}},
        high: history.map(item => item.high),
        increasing: {line: {color: '#17BECF'}},
        line: {color: 'rgba(31,119,180,1)'},
        low: history.map(item => item.low),
        open: history.map(item => item.open),
        type: 'candlestick',
        xaxis: 'x',
        yaxis: 'y'
    };

    var data = [trace1];

    var layout = {
    dragmode: 'zoom',
    margin: {
        r: 10,
        t: 25,
        b: 40,
        l: 60
    },
    showlegend: false,
    xaxis: {
        autorange: true,
        domain: [0, 1],
        title: {
        text: 'Date'
        },
        type: 'date'
    },
    yaxis: {
        autorange: true,
        domain: [0, 1],
        type: 'linear'
    }
    };

    Plotly.newPlot('graphDiv', data, layout);
}

button.addEventListener('click', fetch_history)
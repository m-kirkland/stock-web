const button = document.getElementById('button')
const tickerField = document.getElementById('tickerField')
const periodField = document.getElementById('periodField')
const intervalField = document.getElementById('intervalField')
const responseField = document.getElementById('response')
const loadingAnim = document.getElementById('loadingAnim')
const graphDiv = document.getElementById('graphDiv')
const searchDropdown = document.getElementById('searchDropdown')

function debounce(func, delay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, delay);
  };
}

async function fetchHistory() {
    responseField.textContent = ""
    graphDiv.textContent = ""
    loadingAnim.style.display = "block"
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
        displayGraph(data.result.quotes)
    } catch (error) {
        console.error('ERROR server response: ', error)
        searchResults = await searchFor(tickerField.value)
        responseField.textContent = searchResults
        renderSearchResults()
    }
}

const debouncedSearch = debounce(async (query) => {
  const searchResults = await searchFor(query);
  renderSearchResults(searchResults);
}, 500);

async function updateSearch() {
  debouncedSearch(tickerField.value);
}

async function searchFor(query) {
    loadingAnim.style.display = "block"
    try {
        const response = await fetch('/api/search_for', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                query: query
             })
        })
        const data = await response.json()
        loadingAnim.style.display = "none"
        return data.results.quotes.map(item => item.symbol)
    } catch (error) {
        loadingAnim.style.display = "none"
        return "bad search request: ", error
    }
}

function renderSearchResults(results) {
    searchDropdown.replaceChildren()
    for (const result of results) {
        const newResult = document.createElement("button")
        newResult.textContent = result
        newResult.addEventListener('click', () => {
            tickerField.value = result
            searchDropdown.replaceChildren()
        })
        searchDropdown.append(newResult)
    }
}

function displayGraph(history) {
    graphDiv.textContent = ""
    loadingAnim.style.display = "block"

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
    loadingAnim.style.display = "none"
}

button.addEventListener('click', fetchHistory)
tickerField.addEventListener('input', updateSearch)
const BOARD_SIZE = 8;
let gameData = [];

// Чистий масив даних
function initBoard() {
    gameData = [];
    for (let r = 1; r <= BOARD_SIZE; r++) {
        for (let c = 1; c <= BOARD_SIZE; c++) {
            let colLabel = String.fromCharCode(64 + c);
            let isMined = Math.random() < 0.15 ? 1 : 0; // 15% шанс на міну

            gameData.push({
                "Рядок": `${r}`,
                "Стовпець": colLabel,
                "Стан": -1,        // -1 - початковий стан
                "Міна": isMined,   // 1 - міна, а 0 - безпечно
                "rowIdx": r,       
                "colIdx": c
            });
        }
    }
    calculateNumbers(); // Рахуємо міни для всього поля
}

// Рахуємо кількість мін навколо кожної клітинки 
function calculateNumbers() {
    for (let item of gameData) {
        if (item.Міна === 1) continue;

        let count = 0;
        let neighbors = gameData.filter(other => 
            Math.abs(other.rowIdx - item.rowIdx) <= 1 && 
            Math.abs(other.colIdx - item.colIdx) <= 1
        );

        for (let n of neighbors) {
            if (n.Міна === 1) count++;
        }
        item.Цифра = count; // Записуємо кількість мін у восьми сусідніх клітинках
    }
}

initBoard();

// Налаштування WebDataRocks
const pivot = new WebDataRocks({
    container: "#wdr-component",
    toolbar: false,
    report: {
        dataSource: {
            data: gameData
        },
        slice: {
            rows: [{ uniqueName: "Рядок" }],
            columns: [{ uniqueName: "Стовпець" }],
            measures: [{
                uniqueName: "Стан",
                aggregation: "sum" // виводиться число, яке і є
            }]
        },
        options: {
            grid: {
                showGrandTotals: "off",
                showTotals: "off"
            }
        }
    },
    global: {
        localhost: true
    },
    ready: function() {
        pivot.on('cellclick', handleCellClick);
    },
    // Метод для того як виглядає клітинка
    customizeCell: function(cellHtml, cellData) {
        // Якщо це внутрішня клітинка з нашими даними
        if (cellData.type === "value" && !cellData.isTotal) {
            let val = cellData.value; // Отримуємо число-код стану

            if (val === -1) {
                cellHtml.text = "■";  // Закрита клітинка
            } else if (val === 9) {
                cellHtml.text = "💥"; // Вибух
            } else if (val === 0) {
                cellHtml.text = " ";  // Пуста відкрита клітинка
            } else {
                cellHtml.text = val;  // Цифра - кількість мін 
            }
        }
    }
});

function openCellRecursive(r, c) {
    if (r < 1 || r > BOARD_SIZE || c < 1 || c > BOARD_SIZE)
        return;

    let item = gameData.find(sq => sq.rowIdx === r && sq.colIdx === c);

    if (!item || item.Стан !== -1 || item.Міна === 1)
        return;

    item.Стан = item.Цифра;

    if (item.Цифра === 0) {
        openCellRecursive(r - 1, c - 1);
        openCellRecursive(r, c - 1);
        openCellRecursive(r + 1, c - 1);
        openCellRecursive(r + 1, c);
        openCellRecursive(r + 1, c + 1);
        openCellRecursive(r, c + 1);
        openCellRecursive(r - 1, c + 1);
        openCellRecursive(r - 1, c);
    }
}

function checkWin() {
    let closedCell = gameData.filter(item => item.Стан === -1).length;
    let totalMines = gameData.filter(item => item.Міна === 1).length;
    
    if (closedCell === totalMines) {
        document.getElementById("game-status").innerText = "Вітаю! Ви перемогли!";
    }
}

// Логіка обробки кліку
function handleCellClick(cell) {
    if (!cell.rows || cell.rows.length === 0 || !cell.columns || cell.columns.length === 0) 
        return;

    let clickedRow = cell.rows[0].caption;
    let clickedCol = cell.columns[0].caption;

    let targetSquare = gameData.find(item => item.Рядок === clickedRow && item.Стовпець === clickedCol);

    // Якщо клітинка вже відкрита — нічого не робимо
    if (!targetSquare || targetSquare.Стан !== -1) return;

    if (targetSquare.Міна === 1) {
        targetSquare.Стан = 9; 
        document.getElementById("game-status").innerText = "Гра закінчена! Ви програли.";
        revealAllMines();
    } else {
        openCellRecursive(targetSquare.rowIdx, targetSquare.colIdx);
        checkWin();
    }

    pivot.updateData({ data: gameData });
}

// Відкриваємо всі міни при програші
function revealAllMines() {
    for (let item of gameData) {
        if (item.Міна === 1) {
            item.Стан = 9; 
        }
    }
}
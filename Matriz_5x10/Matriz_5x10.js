function initExercise() {
    const container = document.getElementById('content');

    // 1. Obtener elementos del DOM
    const generateBtn = container.querySelector('#generate-matrix-btn');
    const mainMatrixContainer = container.querySelector('#matrix-main-container');
    const rowResultsContainer = container.querySelector('#matrix-row-results');
    const colResultsContainer = container.querySelector('#matrix-col-results');

    const ROWS = 5;
    const COLS = 10;

    // 2. Función para generar la matriz con números aleatorios
    function generateRandomMatrix() {
        const matrix = [];
        for (let i = 0; i < ROWS; i++) {
            const row = [];
            for (let j = 0; j < COLS; j++) {
                // Números aleatorios entre 1 y 100
                row.push(Math.floor(Math.random() * 100) + 1);
            }
            matrix.push(row);
        }
        return matrix;
    }

    // 3. Función para crear y mostrar una tabla HTML a partir de una matriz de datos
    function createTable(data, headers = []) {
        const table = document.createElement('table');
        
        if (headers.length > 0) {
            const thead = table.createTHead();
            const headerRow = thead.insertRow();
            headers.forEach(headerText => {
                const th = document.createElement('th');
                th.textContent = headerText;
                headerRow.appendChild(th);
            });
        }

        const tbody = table.createTBody();
        data.forEach(rowData => {
            const row = tbody.insertRow();
            rowData.forEach(cellData => {
                const cell = row.insertCell();
                // Si es un número, formatearlo a 2 decimales si es necesario
                cell.textContent = typeof cellData === 'number' && !Number.isInteger(cellData) 
                    ? cellData.toFixed(2) 
                    : cellData;
            });
        });
        return table;
    }

    // 4. Función principal que se ejecuta al hacer clic
    function handleGeneration() {
        // Limpiar contenedores anteriores
        mainMatrixContainer.innerHTML = '';
        rowResultsContainer.innerHTML = '';
        colResultsContainer.innerHTML = '';

        // a) Generar matriz
        const matrix = generateRandomMatrix();

        // b) Calcular estadísticas de filas (Arreglos A y B)
        const arrayA = []; // Suma de filas
        const arrayB = []; // Promedio de filas
        matrix.forEach(row => {
            const sum = row.reduce((acc, val) => acc + val, 0);
            arrayA.push(sum);
            arrayB.push(sum / COLS);
        });

        // c) Calcular estadísticas de columnas (Arreglos C y D)
        const arrayC = new Array(COLS).fill(0); // Suma de columnas
        const arrayD = []; // Promedio de columnas
        for (let j = 0; j < COLS; j++) {
            for (let i = 0; i < ROWS; i++) {
                arrayC[j] += matrix[i][j];
            }
        }
        arrayC.forEach(sum => {
            arrayD.push(sum / ROWS);
        });

        // d) Mostrar todo en la interfaz

        // Matriz Principal
        mainMatrixContainer.appendChild(createTable(matrix));

        // Resultados de Filas (A y B)
        const rowResultsData = [];
        for (let i = 0; i < ROWS; i++) {
            rowResultsData.push([arrayA[i], arrayB[i]]);
        }
        rowResultsContainer.appendChild(createTable(rowResultsData, ['A (Suma)', 'B (Prom.)']));

        // Resultados de Columnas (C y D)
        const colResultsData = [
            ['C (Suma)', ...arrayC],
            ['D (Prom.)', ...arrayD]
        ];
        
        // Para mostrar C y D, creamos una tabla donde la primera columna es el header
        const colTable = document.createElement('table');
        const colTbody = colTable.createTBody();
        colResultsData.forEach(rowData => {
            const row = colTbody.insertRow();
            rowData.forEach((cellData, index) => {
                const cell = row.insertCell();
                cell.textContent = typeof cellData === 'number' && !Number.isInteger(cellData) 
                    ? cellData.toFixed(2) 
                    : cellData;
                // Poner en negrita la primera celda (C y D)
                if (index === 0) {
                    cell.style.fontWeight = '600';
                }
            });
        });
        colResultsContainer.appendChild(colTable);
    }

    // 5. Añadir evento al botón
    generateBtn.addEventListener('click', handleGeneration);

    // 6. Generar una matriz inicial al cargar el ejercicio
    handleGeneration();
}
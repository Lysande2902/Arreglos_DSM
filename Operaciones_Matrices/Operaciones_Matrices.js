function initExercise() {
    const container = document.getElementById('content');
    const gridAContainer = container.querySelector('#grid-a-container');
    const gridBContainer = container.querySelector('#grid-b-container');
    const sumBtn = container.querySelector('#sum-btn');
    const subtractBtn = container.querySelector('#subtract-btn');
    const productBtn = container.querySelector('#product-btn');
    const divisionBtn = container.querySelector('#division-btn');
    const resultDiv = container.querySelector('#result-ex3');
    const MATRIX_SIZE = 2;

    // 1. Función para crear una cuadrícula de inputs de 2x2
    function createGrid(gridContainer) {
        const table = document.createElement('table');
        for (let i = 0; i < MATRIX_SIZE; i++) {
            const tr = document.createElement('tr');
            for (let j = 0; j < MATRIX_SIZE; j++) {
                const td = document.createElement('td');
                const input = document.createElement('input');
                input.type = 'number';
                input.classList.add('matrix-input');
                input.value = 0; // Valor por defecto
                td.appendChild(input);
                tr.appendChild(td);
            }
            table.appendChild(tr);
        }
        gridContainer.appendChild(table);
    }

    // 2. Función para leer los valores de una cuadrícula y devolver una matriz
    function getMatrixFromGrid(gridContainer) {
        const matrix = [];
        const inputs = gridContainer.querySelectorAll('.matrix-input');
        let allFilled = true;
        for (let i = 0; i < MATRIX_SIZE; i++) {
            const row = [];
            for (let j = 0; j < MATRIX_SIZE; j++) {
                const input = inputs[i * MATRIX_SIZE + j];
                const value = parseFloat(input.value);
                if (input.value.trim() === '' || isNaN(value)) {
                    allFilled = false;
                }
                row.push(value);
            }
            matrix.push(row);
        }
        return allFilled ? matrix : null;
    }

    // 3. Función genérica para realizar operaciones elemento por elemento
    function operateMatrices(a, b, operation) {
        const resultMatrix = [];
        for (let i = 0; i < MATRIX_SIZE; i++) {
            const newRow = [];
            for (let j = 0; j < MATRIX_SIZE; j++) {
                newRow.push(operation(a[i][j], b[i][j]));
            }
            resultMatrix.push(newRow);
        }
        return resultMatrix;
    }

    // 4. Función para mostrar el resultado
    function displayResult(matrix, title) {
        resultDiv.innerHTML = `<h4>${title}</h4>`;
        const resultPre = document.createElement('pre');
        // Formatea los números para que se vean bien alineados
        resultPre.textContent = matrix.map(row => 
            row.map(num => num.toFixed(2).padStart(8, ' ')).join(' ')
        ).join('\n');
        resultDiv.appendChild(resultPre);
    }

    // 5. Función principal que se ejecuta al hacer clic en un botón de operación
    function handleOperation(operationFn, title) {
        const matrixA = getMatrixFromGrid(gridAContainer);
        const matrixB = getMatrixFromGrid(gridBContainer);

        if (!matrixA || !matrixB) {
            resultDiv.innerHTML = '<p class="error">Por favor, llena todas las casillas con números.</p>';
            return;
        }

        // Validar división por cero
        if (title.includes('División')) {
            for (let i = 0; i < MATRIX_SIZE; i++) {
                for (let j = 0; j < MATRIX_SIZE; j++) {
                    if (matrixB[i][j] === 0) {
                        resultDiv.innerHTML = '<p class="error">Error: No se puede dividir por cero.</p>';
                        return;
                    }
                }
            }
        }

        const resultMatrix = operateMatrices(matrixA, matrixB, operationFn);
        displayResult(resultMatrix, `Resultado (${title}):`);
    }

    // 6. Añadir eventos a los botones
    sumBtn.addEventListener('click', () => handleOperation((a, b) => a + b, 'Suma'));
    subtractBtn.addEventListener('click', () => handleOperation((a, b) => a - b, 'Resta'));
    productBtn.addEventListener('click', () => handleOperation((a, b) => a * b, 'Producto'));
    divisionBtn.addEventListener('click', () => handleOperation((a, b) => a / b, 'División'));

    // 7. Crear las cuadrículas iniciales al cargar el ejercicio
    createGrid(gridAContainer);
    createGrid(gridBContainer);
}
function initExercise() {
    // El navegador carga este script después de que el HTML del ejercicio está en su lugar.
    const container = document.getElementById('content');

    const sizeInput = container.querySelector('#matrix-size');
    const generateBtn = container.querySelector('#generate-grid-btn');
    const gridContainer = container.querySelector('#grid-container');
    const resultDiv = container.querySelector('#result-ex2');

    generateBtn.addEventListener('click', () => {
        const size = parseInt(sizeInput.value, 10);
        if (size < 2) {
            resultDiv.innerHTML = '<p class="error">El tamaño debe ser al menos 2.</p>';
            gridContainer.innerHTML = '';
            return;
        }
        createGrid(size);
    });

    function createGrid(size) {
        gridContainer.innerHTML = ''; // Limpiar cuadrícula anterior
        resultDiv.innerHTML = '';   // Limpiar resultado anterior

        const table = document.createElement('table');
        for (let i = 0; i < size; i++) {
            const tr = document.createElement('tr');
            for (let j = 0; j < size; j++) {
                const td = document.createElement('td');
                const input = document.createElement('input');
                input.type = 'number';
                input.classList.add('matrix-input');
                td.appendChild(input);
                tr.appendChild(td);
            }
            table.appendChild(tr);
        }
        gridContainer.appendChild(table);

        const checkBtn = document.createElement('button');
        checkBtn.textContent = 'Verificar Cuadrado Mágico';
        checkBtn.className = 'btn';
        checkBtn.addEventListener('click', () => checkMagicSquare(size));
        gridContainer.appendChild(checkBtn);
    }

    function getMatrixFromGrid(size) {
        const matrix = [];
        const inputs = gridContainer.querySelectorAll('.matrix-input');
        let allFilled = true;

        for (let i = 0; i < size; i++) {
            const row = [];
            for (let j = 0; j < size; j++) {
                const input = inputs[i * size + j];
                const value = parseInt(input.value, 10);
                if (input.value.trim() === '' || isNaN(value)) {
                    allFilled = false;
                }
                row.push(value);
            }
            matrix.push(row);
        }

        if (!allFilled) {
            return null; // Retorna null si alguna celda está vacía
        }
        return matrix;
    }

    function checkMagicSquare(size) {
        const matrix = getMatrixFromGrid(size);

        if (!matrix) {
            resultDiv.innerHTML = '<p class="error">Por favor, llena todas las casillas con números.</p>';
            return;
        }

        // 1. Calcular la constante mágica (la suma de la primera fila)
        const magicConstant = matrix[0].reduce((sum, num) => sum + num, 0);
        let isMagic = true;

        // 2. Verificar la suma de las demás filas
        for (let i = 1; i < size; i++) {
            const rowSum = matrix[i].reduce((sum, num) => sum + num, 0);
            if (rowSum !== magicConstant) {
                isMagic = false;
                break;
            }
        }

        // 3. Verificar la suma de las columnas (si aún es mágico)
        if (isMagic) {
            for (let j = 0; j < size; j++) {
                let colSum = 0;
                for (let i = 0; i < size; i++) {
                    colSum += matrix[i][j];
                }
                if (colSum !== magicConstant) {
                    isMagic = false;
                    break;
                }
            }
        }

        // 4. Verificar la suma de la diagonal principal (si aún es mágico)
        if (isMagic) {
            let diag1Sum = 0;
            for (let i = 0; i < size; i++) {
                diag1Sum += matrix[i][i];
            }
            if (diag1Sum !== magicConstant) {
                isMagic = false;
            }
        }

        // 5. Verificar la suma de la diagonal secundaria (si aún es mágico)
        if (isMagic) {
            let diag2Sum = 0;
            for (let i = 0; i < size; i++) {
                diag2Sum += matrix[i][size - 1 - i];
            }
            if (diag2Sum !== magicConstant) {
                isMagic = false;
            }
        }

        // 6. Mostrar el resultado final
        if (isMagic) {
            resultDiv.innerHTML = `<p class="success">¡Es un cuadrado mágico! La constante mágica es: <strong>${magicConstant}</strong></p>`;
        } else {
            resultDiv.innerHTML = `<p class="error">No es un cuadrado mágico. Las sumas no coinciden.</p>`;
        }
    }

    // Generar la cuadrícula inicial de 3x3 al cargar el ejercicio.
    createGrid(parseInt(sizeInput.value, 10));
}
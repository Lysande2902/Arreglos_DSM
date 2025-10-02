function initExercise() {
    const container = document.getElementById('content');

    // 1. Obtener elementos del DOM
    const sizeInput = container.querySelector('#matrix-size-ex4');
    const generateBtn = container.querySelector('#generate-identity-btn');
    const resultDiv = container.querySelector('#result-ex4');

    // 2. Función para generar la matriz identidad
    function generateIdentityMatrix(size) {
        const matrix = [];
        for (let i = 0; i < size; i++) {
            const row = [];
            for (let j = 0; j < size; j++) {
                // Si el índice de la fila es igual al de la columna, es la diagonal principal
                row.push(i === j ? 1 : 0);
            }
            matrix.push(row);
        }
        return matrix;
    }

    // 3. Función para mostrar la matriz en la página
    function displayMatrix(matrix) {
        resultDiv.innerHTML = '<h4>Matriz Generada:</h4>';
        const resultPre = document.createElement('pre');
        resultPre.textContent = matrix.map(row => row.join('   ')).join('\n');
        resultDiv.appendChild(resultPre);
    }

    // 4. Función principal que se ejecuta al hacer clic
    function handleGeneration() {
        const size = parseInt(sizeInput.value, 10);

        if (size < 2) {
            resultDiv.innerHTML = '<p class="error">El tamaño debe ser al menos 2.</p>';
            return;
        }

        const identityMatrix = generateIdentityMatrix(size);
        displayMatrix(identityMatrix);
    }

    // 5. Añadir evento al botón
    generateBtn.addEventListener('click', handleGeneration);

    // 6. Generar una matriz inicial al cargar el ejercicio
    handleGeneration();
}
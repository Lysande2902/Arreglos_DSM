function initExercise() {
    // El navegador carga este script después de que el HTML del ejercicio está en su lugar.
    const container = document.getElementById('content');

    // 1. Definir el arreglo bidimensional (matriz)
    const matrix = [
        [0, 2, 5, 7, 6],
        [0, 0, 0, 3, 8],
        [2, 9, 6, 3, 4],
        [1, 5, 6, 1, 4],
        [0, 9, 2, 5, 0],
    ];

    // 2. Obtener los elementos del DOM usando el 'container' para evitar conflictos
    const calculateBtn = container.querySelector('#calculate-zeros-btn');
    const resultDiv = container.querySelector('#result-ex1');
    const matrixDisplay = container.querySelector('#matrix-display');

    // 3. Mostrar la matriz en la página para que el usuario la vea
    matrixDisplay.textContent = matrix.map(row => row.join('\t')).join('\n');

    // 4. Añadir el evento de clic al botón
    calculateBtn.addEventListener('click', () => {
        // Limpiar resultados anteriores
        resultDiv.innerHTML = '<h4>Resultados:</h4>';

        const resultList = document.createElement('ul');

        // 5. Iterar sobre cada renglón para contar los ceros
        matrix.forEach((row, index) => {
            const zeroCount = row.filter(num => num === 0).length;
            const listItem = document.createElement('li');
            listItem.textContent = `En el renglón ${index + 1} hay: ${zeroCount} cero(s).`;
            resultList.appendChild(listItem);
        });

        resultDiv.appendChild(resultList);
    });
}
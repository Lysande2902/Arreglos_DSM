document.addEventListener('DOMContentLoaded', () => {
    const menu = document.getElementById('menu');
    const content = document.getElementById('content');

    menu.addEventListener('click', (event) => {
        if (event.target.tagName === 'A') {
            event.preventDefault();
            const exercise = event.target.dataset.exercise;
            if (exercise) {
                loadExercise(exercise);
            }
        }
    });

    async function loadExercise(exerciseName) {
        const htmlFile = `${exerciseName}/${exerciseName}.html`;
        const jsFile = `${exerciseName}/${exerciseName}.js`;
        content.innerHTML = '<p>Cargando...</p>'; // Añadimos un feedback para el usuario
    
        try {
            // 1. Cargar solo el HTML del ejercicio
            const htmlResponse = await fetch(htmlFile);
    
            if (!htmlResponse.ok) {
                throw new Error(`No se pudo cargar ${htmlFile}`);
            }
    
            const html = await htmlResponse.text();
    
            // 2. Limpiar el contenido anterior y añadir el nuevo HTML
            content.innerHTML = html;
    
            // 3. Limpiar el script del ejercicio anterior
            const oldScript = document.querySelector('script[data-exercise-script]');
            if (oldScript) {
                oldScript.remove();
            }

            // 4. Crear un nuevo tag <script> y asignarle el SRC.
            // El navegador se encargará de cargarlo y ejecutarlo.
            const script = document.createElement('script');
            script.setAttribute('data-exercise-script', 'true'); // Marcar para poder borrarlo después
            script.src = jsFile;
            // Cuando el script se cargue, llamará a la función de inicialización.
            script.onload = () => {
                initExercise();
            };
            document.body.appendChild(script);
    
        } catch (error) {
            console.error(`Error al cargar el ejercicio ${exerciseName}:`, error);
            content.innerHTML = `<p>Error al cargar el ejercicio. Verifica que los archivos existan y no haya errores de red.</p>`;
        }
    }
});

// Objeto compartido con la posición del mouse (de -1 a 1 en cada eje).
// No usamos useState aquí a propósito: el mouse se mueve 60 veces por segundo y
// no queremos que React vuelva a pintar todo cada vez. Three.js lo lee en cada frame.
export const mouseGlobal = { x: 0, y: 0 };

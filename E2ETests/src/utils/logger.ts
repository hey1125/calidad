/**
 * Logger simple con marca de tiempo. Los mensajes salen en la consola
 * (reporter "list") y quedan dentro del reporte HTML como salida estándar de cada prueba.
 */
type Level = 'INFO' | 'STEP' | 'WARN' | 'ERROR';

function write(level: Level, message: string): void {
    const time = new Date().toISOString().substring(11, 23);
    const line = `[${time}] [${level}] ${message}`;
    if (level === 'ERROR') console.error(line);
    else if (level === 'WARN') console.warn(line);
    else console.log(line);
}

export const logger = {
    info: (message: string) => write('INFO', message),
    step: (message: string) => write('STEP', message),
    warn: (message: string) => write('WARN', message),
    error: (message: string) => write('ERROR', message),
};

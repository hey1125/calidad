import fs from 'node:fs';
import path from 'node:path';
import { env } from '../config/env';

/**
 * Carga un archivo de datos JSON desde la carpeta de datos (src/data por defecto).
 * Las pruebas leen los datos en tiempo de ejecución: para agregar o cambiar un caso
 * basta con editar el JSON, sin modificar el código.
 */
export function loadData<T>(fileName: string): T {
    const filePath = path.join(env.dataDir, fileName);
    if (!fs.existsSync(filePath)) {
        throw new Error(`No se encontró el archivo de datos: ${filePath}`);
    }
    try {
        return JSON.parse(fs.readFileSync(filePath, 'utf-8')) as T;
    } catch (error) {
        throw new Error(`El archivo de datos ${fileName} no es un JSON válido: ${(error as Error).message}`);
    }
}

// ----- Tipos de los archivos de datos -----

export interface UserAccount {
    key: string;
    description: string;
    email: string;
    password: string;
    nationalId: string;
    firstName: string;
    fullName: string;
    landingPath: string;
    landingHeading: string;
}

export interface UsersData {
    endUser: UserAccount;
    validLogins: UserAccount[];
}

export interface InvalidLoginCase {
    id: string;
    description: string;
    email: string;
    password: string;
    expectedMessage: string;
}

export interface InvalidEmailCase {
    id: string;
    description: string;
    email: string;
    expectedMessage: string;
}

export interface RegisterForm {
    cedula: string;
    nombre: string;
    apellido1: string;
    apellido2: string;
    telefono: string;
    email: string;
    password: string;
    fechaNacimiento: string;
}

export interface InvalidRegisterCase {
    id: string;
    description: string;
    overrides: Partial<RegisterForm>;
    expectedMessage: string;
}

export interface RegisterData {
    validBase: RegisterForm;
    invalidCases: InvalidRegisterCase[];
}

export interface DateFilterCase {
    id: string;
    description: string;
    startDate: string;
    endDate: string;
    expectedCount: number;
}

export interface DashboardData {
    expectedTotalPayments: number;
    filters: DateFilterCase[];
    invalidRange: { startDate: string; endDate: string; expectedTitle: string; expectedMessage: string };
}

export interface InvalidIbanCase {
    id: string;
    description: string;
    iban: string;
    expectedTitle: string;
    expectedMessage: string;
}

export interface PaymentsData {
    invalidIbans: { id: string; description: string; iban: string; expectedMessage: string }[];
    validPayment: { iban: string; promoLabel: string | null };
}

export interface BankAccountsData {
    invalidIbans: InvalidIbanCase[];
}

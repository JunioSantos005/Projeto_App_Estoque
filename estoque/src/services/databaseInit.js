import { initializeDatabase } from './database';

let dbInstance = null;

export const initDatabase = async () => {
  try {
    if (!dbInstance) {
      console.log('Inicializando banco de dados...');
      dbInstance = await initializeDatabase();
      
      const tables = await getTables(dbInstance);
      console.log('Tabelas disponíveis:', tables);
      
      return dbInstance;
    }
    
    return dbInstance;
  } catch (error) {
    console.error('Erro crítico ao inicializar banco:', error);
    return null;
  }
};

export const getDatabase = () => {
  return dbInstance;
};

export const runQuery = async (sql, params = []) => {
  try {
    const db = await getDatabase();
    if (!db) {
      console.error('Banco de dados não inicializado');
      return null;
    }
    
    return await db.runAsync(sql, params);
  } catch (error) {
    console.error('Erro na query:', error, 'SQL:', sql);
    throw error;
  }
};

export const runSelect = async (sql, params = []) => {
  try {
    const db = await getDatabase();
    if (!db) {
      console.error('Banco de dados não inicializado');
      return [];
    }
    
    return await db.getAllAsync(sql, params);
  } catch (error) {
    console.error('Erro na query select:', error, 'SQL:', sql);
    throw error;
  }
};

export const getTables = async (db) => {
  try {
    const tables = await runSelect(
      "SELECT name FROM sqlite_master WHERE type='table'"
    );
    return tables.map(table => table.name);
  } catch (error) {
    console.error('Erro ao listar tabelas:', error);
    return [];
  }
};
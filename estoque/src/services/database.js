import * as SQLite from 'expo-sqlite';

let database = null;

export const initDatabase = async () => {
  try {
    if (database) {
      return database;
    }

    console.log('🚀 Inicializando banco de dados...');
    database = await SQLite.openDatabaseAsync('estoque.db');
    
    await createTables();
    
    console.log('Banco de dados inicializado com sucesso');
    return database;
  } catch (error) {
    console.error('Erro ao inicializar banco de dados:', error);
    database = null;
    throw error;
  }
};

const createTables = async () => {
  try {
    await database.execAsync(`
      -- Tabela de produtos
      CREATE TABLE IF NOT EXISTS produtos (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        quantidade INTEGER NOT NULL DEFAULT 0,
        precoCompra REAL NOT NULL,
        precoVenda REAL NOT NULL,
        created_at TEXT DEFAULT (datetime('now', 'localtime')),
        updated_at TEXT DEFAULT (datetime('now', 'localtime'))
      );

      -- Tabela de movimentacoes
      CREATE TABLE IF NOT EXISTS movimentacoes (
        id TEXT PRIMARY KEY,
        produtoId TEXT,
        label TEXT NOT NULL,
        value TEXT NOT NULL,
        date TEXT NOT NULL,
        hora TEXT NOT NULL,
        tipo INTEGER NOT NULL,
        tipoMovimentacao TEXT NOT NULL,
        quantidade INTEGER NOT NULL,
        custo REAL,
        revenue REAL,
        profit REAL,
        isUpdate INTEGER DEFAULT 0,
        mudancas TEXT,
        created_at TEXT DEFAULT (datetime('now', 'localtime'))
      );
    `);
    
    console.log('Tabelas criadas com sucesso');
  } catch (error) {
    console.error('Erro ao criar tabelas:', error);
    throw error;
  }
};

export const getDatabase = async () => {
  if (!database) {
    await initDatabase();
  }
  return database;
};

export const executeQuery = async (sql, params = []) => {
  try {
    const db = await getDatabase();
    const result = await db.runAsync(sql, params);
    return result;
  } catch (error) {
    console.error('Erro na query:', error);
    console.error('SQL:', sql);
    console.error('Params:', params);
    throw error;
  }
};

// Executar query de seleção
export const executeSelect = async (sql, params = []) => {
  try {
    const db = await getDatabase();
    const result = await db.getAllAsync(sql, params);
    return result || [];
  } catch (error) {
    console.error('Erro na query select:', error);
    console.error('SQL:', sql);
    console.error('Params:', params);
    return [];
  }
};

export const isDatabaseInitialized = () => {
  return database !== null;
};

export const clearDatabase = async () => {
  try {
    const db = await getDatabase();
    await db.execAsync('DELETE FROM produtos');
    await db.execAsync('DELETE FROM movimentacoes');
    console.log('Banco de dados limpo');
    return true;
  } catch (error) {
    console.error('Erro ao limpar banco:', error);
    return false;
  }
};

export default {
  initDatabase,
  getDatabase,
  executeQuery,
  executeSelect,
  isDatabaseInitialized,
  clearDatabase
};
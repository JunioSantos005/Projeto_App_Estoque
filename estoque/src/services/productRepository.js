import { executeQuery, executeSelect } from './database';

class ProductRepository {
  async getAllProducts() {
    try {
      const products = await executeSelect(
        'SELECT * FROM produtos ORDER BY created_at DESC'
      );
      
      return products.map(product => ({
        ...product,
        quantidade: parseInt(product.quantidade) || 0,
        precoCompra: parseFloat(product.precoCompra) || 0,
        precoVenda: parseFloat(product.precoVenda) || 0
      }));
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
      return [];
    }
  }

  async getProductById(id) {
    try {
      const products = await executeSelect(
        'SELECT * FROM produtos WHERE id = ?',
        [id]
      );
      
      if (products.length === 0) return null;
      
      const product = products[0];
      return {
        ...product,
        quantidade: parseInt(product.quantidade) || 0,
        precoCompra: parseFloat(product.precoCompra) || 0,
        precoVenda: parseFloat(product.precoVenda) || 0
      };
    } catch (error) {
      console.error('Erro ao buscar produto por ID:', error);
      return null;
    }
  }

  async getProductByName(name) {
    try {
      const products = await executeSelect(
        'SELECT * FROM produtos WHERE LOWER(name) = LOWER(?)',
        [name.trim()]
      );
      
      if (products.length === 0) return null;
      
      const product = products[0];
      return {
        ...product,
        quantidade: parseInt(product.quantidade) || 0,
        precoCompra: parseFloat(product.precoCompra) || 0,
        precoVenda: parseFloat(product.precoVenda) || 0
      };
    } catch (error) {
      console.error('Erro ao buscar produto por nome:', error);
      return null;
    }
  }

  async addProduct(product) {
    try {
      console.log('Adicionando produto:', product.name);
      
      await executeQuery(
        `INSERT INTO produtos (id, name, quantidade, precoCompra, precoVenda) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          product.id,
          product.name,
          product.quantidade,
          product.precoCompra,
          product.precoVenda
        ]
      );
      
      console.log('Produto adicionado:', product.name);
      
      return { 
        success: true,
        product: product 
      };
    } catch (error) {
      console.error('Erro ao adicionar produto:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  }

  async updateProduct(product) {
    try {
      console.log('Atualizando produto:', product.name);
      
      await executeQuery(
        `UPDATE produtos 
         SET name = ?, quantidade = ?, precoCompra = ?, precoVenda = ?, 
             updated_at = datetime('now', 'localtime')
         WHERE id = ?`,
        [
          product.name,
          product.quantidade,
          product.precoCompra,
          product.precoVenda,
          product.id
        ]
      );
      
      console.log('Produto atualizado:', product.name);
      
      return { success: true };
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      return { success: false, error: error.message };
    }
  }

  async updateProductQuantity(id, quantidade) {
    try {
      await executeQuery(
        `UPDATE produtos 
         SET quantidade = ?, updated_at = datetime('now', 'localtime')
         WHERE id = ?`,
        [quantidade, id]
      );
      
      return { success: true };
    } catch (error) {
      console.error('Erro ao atualizar quantidade:', error);
      return { success: false, error: error.message };
    }
  }

  async deleteProduct(id) {
    try {
      await executeQuery(
        'DELETE FROM produtos WHERE id = ?',
        [id]
      );
      
      console.log('✅ Produto removido:', id);
      return { success: true };
    } catch (error) {
      console.error('❌ Erro ao remover produto:', error);
      return { success: false, error: error.message };
    }
  }

  async countProducts() {
    try {
      const result = await executeSelect('SELECT COUNT(*) as count FROM produtos');
      return result[0]?.count || 0;
    } catch (error) {
      console.error('Erro ao contar produtos:', error);
      return 0;
    }
  }

  async getLowStockProducts(limit = 5) {
    try {
      const products = await executeSelect(
        'SELECT * FROM produtos WHERE quantidade <= ? AND quantidade > 0 ORDER BY quantidade ASC',
        [limit]
      );
      
      return products.map(product => ({
        ...product,
        quantidade: parseInt(product.quantidade) || 0,
        precoCompra: parseFloat(product.precoCompra) || 0,
        precoVenda: parseFloat(product.precoVenda) || 0
      }));
    } catch (error) {
      console.error('Erro ao buscar produtos com estoque baixo:', error);
      return [];
    }
  }

  async getOutOfStockProducts() {
    try {
      const products = await executeSelect(
        'SELECT * FROM produtos WHERE quantidade = 0 ORDER BY name ASC'
      );
      
      return products.map(product => ({
        ...product,
        quantidade: parseInt(product.quantidade) || 0,
        precoCompra: parseFloat(product.precoCompra) || 0,
        precoVenda: parseFloat(product.precoVenda) || 0
      }));
    } catch (error) {
      console.error('Erro ao buscar produtos esgotados:', error);
      return [];
    }
  }

  async getTotalInventoryValue() {
    try {
      const result = await executeSelect(
        'SELECT SUM(precoCompra * quantidade) as total FROM produtos'
      );
      
      const total = parseFloat(result[0]?.total) || 0;
      return total;
    } catch (error) {
      console.error('Erro ao calcular valor do estoque:', error);
      return 0;
    }
  }
}

export default new ProductRepository();
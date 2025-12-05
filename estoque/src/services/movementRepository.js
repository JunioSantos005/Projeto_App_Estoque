import { executeQuery, executeSelect } from './database';

class MovementRepository {

  async getAllMovements(type = 'todos') {
    try {
      let query = 'SELECT * FROM movimentacoes';
      let params = [];
      
      if (type === 'entrada') {
        query += ' WHERE tipoMovimentacao = ?';
        params = ['entrada'];
      } else if (type === 'saida') {
        query += ' WHERE tipoMovimentacao = ?';
        params = ['saida'];
      }
      
      query += ' ORDER BY date DESC, hora DESC';
      
      const movements = await executeSelect(query, params);
      
      return movements.map(movement => ({
        ...movement,
        quantidade: parseInt(movement.quantidade) || 0,
        custo: movement.custo ? parseFloat(movement.custo) : 0,
        revenue: movement.revenue ? parseFloat(movement.revenue) : 0,
        profit: movement.profit ? parseFloat(movement.profit) : 0,
        isUpdate: Boolean(movement.isUpdate),
        mudancas: movement.mudancas || null
      }));
    } catch (error) {
      console.error('Erro ao buscar movimentações:', error);
      return [];
    }
  }

  async addMovement(movement) {
    try {
      console.log('Adicionando movimentação:', movement.label);
      
      await executeQuery(
        `INSERT INTO movimentacoes 
         (id, produtoId, label, value, date, hora, tipo, tipoMovimentacao, 
          quantidade, custo, revenue, profit, isUpdate, mudancas) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          movement.id,
          movement.produtoId || null,
          movement.label,
          movement.value,
          movement.date,
          movement.hora,
          movement.tipo,
          movement.tipoMovimentacao,
          movement.quantidade,
          movement.custo || null,
          movement.revenue || null,
          movement.profit || null,
          movement.isUpdate ? 1 : 0,
          movement.mudancas || null
        ]
      );
      
      console.log('Movimentação adicionada:', movement.label);
      return { success: true };
    } catch (error) {
      console.error('Erro ao adicionar movimentação:', error);
      return { success: false, error: error.message };
    }
  }

  async deleteMovementsByProduct(productId) {
    try {
      await executeQuery(
        'DELETE FROM movimentacoes WHERE produtoId = ?',
        [productId]
      );
      
      return { success: true };
    } catch (error) {
      console.error('Erro ao remover movimentações:', error);
      return { success: false, error: error.message };
    }
  }

  async getMovementsByDateRange(startDate, endDate, type = 'todos') {
    try {
      let query = 'SELECT * FROM movimentacoes WHERE date BETWEEN ? AND ?';
      let params = [startDate, endDate];
      
      if (type === 'entrada') {
        query += ' AND tipoMovimentacao = ?';
        params.push('entrada');
      } else if (type === 'saida') {
        query += ' AND tipoMovimentacao = ?';
        params.push('saida');
      }
      
      query += ' ORDER BY date DESC, hora DESC';
      
      const movements = await executeSelect(query, params);
      
      return movements.map(movement => ({
        ...movement,
        quantidade: parseInt(movement.quantidade) || 0,
        custo: movement.custo ? parseFloat(movement.custo) : 0,
        revenue: movement.revenue ? parseFloat(movement.revenue) : 0,
        profit: movement.profit ? parseFloat(movement.profit) : 0,
        isUpdate: Boolean(movement.isUpdate),
        mudancas: movement.mudancas || null
      }));
    } catch (error) {
      console.error('Erro ao buscar movimentações por período:', error);
      return [];
    }
  }

  async getTotals() {
    try {

      const sales = await executeSelect(
        `SELECT 
          SUM(profit) as totalProfit,
          SUM(revenue) as totalRevenue,
          SUM(custo) as totalCost,
          COUNT(*) as count
         FROM movimentacoes 
         WHERE tipoMovimentacao = 'saida' AND profit IS NOT NULL`
      );
      
      const purchases = await executeSelect(
        `SELECT 
          SUM(custo) as totalPurchases,
          COUNT(*) as count
         FROM movimentacoes 
         WHERE tipoMovimentacao = 'entrada' AND custo IS NOT NULL`
      );
      
      return {
        sales: {
          profit: parseFloat(sales[0]?.totalProfit) || 0,
          revenue: parseFloat(sales[0]?.totalRevenue) || 0,
          cost: parseFloat(sales[0]?.totalCost) || 0,
          count: parseInt(sales[0]?.count) || 0
        },
        purchases: {
          total: parseFloat(purchases[0]?.totalPurchases) || 0,
          count: parseInt(purchases[0]?.count) || 0
        }
      };
    } catch (error) {
      console.error('Erro ao calcular totais:', error);
      return {
        sales: { profit: 0, revenue: 0, cost: 0, count: 0 },
        purchases: { total: 0, count: 0 }
      };
    }
  }
}

export default new MovementRepository();
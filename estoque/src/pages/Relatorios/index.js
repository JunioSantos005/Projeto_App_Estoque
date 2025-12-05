import React, { useState, useMemo } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    ScrollView, 
    TouchableOpacity,
    Alert,
    Share
} from 'react-native';
import { useProducts } from '../../Context/productsContext';
import Header from '../../components/Header';
import Balance from '../../components/Balance';

export default function Relatorios() {
  const { produtos, movimentacoes, obterSaldo } = useProducts();
  const [periodo, setPeriodo] = useState('mes');
  const balance = obterSaldo();

  // Função para filtrar movimentos por período
  const filtrarPorPeriodo = (movementsList) => {
    const agora = new Date();
    let dataInicio;

    switch (periodo) {
      case 'dia':

        dataInicio = new Date();
        dataInicio.setHours(0, 0, 0, 0); 
        break;
      case 'semana':
        dataInicio = new Date(agora.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'mes':
        dataInicio = new Date(agora.getFullYear(), agora.getMonth(), 1);
        break;
      default:
        return movementsList;
    }

    return movementsList.filter(mov => {
      const [dia, mes, ano] = mov.date.split('/');
      const dataMov = new Date(ano, mes - 1, dia);
 
      const dataMovNormalizada = new Date(dataMov);
      dataMovNormalizada.setHours(12, 0, 0, 0);
      
      const dataInicioNormalizada = new Date(dataInicio);
      dataInicioNormalizada.setHours(12, 0, 0, 0);

      return dataMovNormalizada >= dataInicioNormalizada;
    });
  };

  const relatorios = useMemo(() => {
    const movimentosFiltrados = filtrarPorPeriodo(movimentacoes);
    const vendas = movimentosFiltrados.filter(m => m.tipoMovimentacao === 'saida' && m.profit !== undefined);
    const entradas = movimentosFiltrados.filter(m => m.tipoMovimentacao === 'entrada');

    // Total de Vendas
    const totalVendas = vendas.reduce((total, v) => total + parseFloat(v.value.replace(',', '.')), 0);
    
    // Lucro Total
    const lucroTotal = vendas.reduce((total, v) => total + v.profit, 0);
    
    // Custo Total das Vendas
    const custoVendas = vendas.reduce((total, v) => total + v.custo, 0);
    
    // Investimento em Compras
    const totalCompras = entradas.reduce((total, e) => total + e.custo, 0);

    // Produtos Mais Vendidos
    const produtosVendidos = {};
    vendas.forEach(venda => {
      const nomeProduto = venda.label.replace('Vendido: ', '');
      if (!produtosVendidos[nomeProduto]) {
        produtosVendidos[nomeProduto] = { quantidade: 0, receita: 0, lucro: 0 };
      }
      produtosVendidos[nomeProduto].quantidade += venda.quantidade ;
      produtosVendidos[nomeProduto].receita += parseFloat(venda.value.replace(',', '.'));
      produtosVendidos[nomeProduto].lucro += venda.profit;
    });

    const topProdutos = Object.entries(produtosVendidos)
      .map(([nome, dados]) => ({ nome, ...dados }))
      .sort((a, b) => b.receita - a.receita)
      .slice(0, 5);

    // Alertas de Estoque Baixo
    const estoqueBaixo = produtos.filter(p => p.quantidade  <= 5 && p.quantidade  > 0);
    const estoqueZerado = produtos.filter(p => p.quantidade  === 0);

    // Margem de Lucro
    const margemLucro = totalVendas > 0 ? (lucroTotal / totalVendas) * 100 : 0;

    // Valor Total do Estoque
    const valorEstoque = produtos.reduce((total, p) => total + (p.precoCompra * p.quantidade ), 0);

    return {
      totalVendas,
      lucroTotal,
      custoVendas,
      totalCompras,
      topProdutos,
      estoqueBaixo,
      estoqueZerado,
      margemLucro,
      valorEstoque,
      totalVendasCount: vendas.length,
      totalEntradasCount: entradas.length
    };
  }, [movimentacoes, produtos, periodo]);

  // Função para compartilhar relatório
  const compartilharRelatorio = async () => {
    try {
      const mensagem = `
📊 RELATÓRIO DO SISTEMA - ${periodo.toUpperCase()}

💰 RESUMO FINANCEIRO:
• Total em Vendas: R$ ${relatorios.totalVendas.toFixed(2)}
• Lucro Total: R$ ${relatorios.lucroTotal.toFixed(2)}
• Margem de Lucro: ${relatorios.margemLucro.toFixed(1)}%
• Investimento em Compras: R$ ${relatorios.totalCompras.toFixed(2)}

📦 ESTOQUE ATUAL:
• Valor Total: R$ ${relatorios.valorEstoque.toFixed(2)}
• Produtos com Estoque Baixo: ${relatorios.estoqueBaixo.length}
• Produtos Esgotados: ${relatorios.estoqueZerado.length}

🛒 TOP PRODUTOS:
${relatorios.topProdutos.map((prod, index) => 
  `${index + 1}. ${prod.nome} - R$ ${prod.receita.toFixed(2)}`
).join('\n')}

Gerado em: ${new Date().toLocaleDateString('pt-BR')}
      `.trim();

      await Share.share({
        message: mensagem,
        title: 'Relatório do Sistema'
      });
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível compartilhar o relatório');
    }
  };

  // Função para exportar dados
  const exportarDados = () => {
    Alert.alert(
      'Exportar Dados',
      'Esta funcionalidade permite exportar todos os dados para CSV ou PDF. Em uma versão futura, você poderá enviar por email ou salvar localmente.',
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <Header showUserButton={false} compact />
      
      <Balance saldo={balance.saldo} gastos={balance.gastos} />

      <View style={styles.filtersContainer}>
        <Text style={styles.filtersTitle}>Período:</Text>
        <View style={styles.filters}>
          {['dia', 'semana', 'mes'].map((item) => (
            <TouchableOpacity
              key={item}
              style={[
                styles.filterButton,
                periodo === item && styles.filterButtonActive
              ]}
              onPress={() => setPeriodo(item)}
            >
              <Text style={[
                styles.filterButtonText,
                periodo === item && styles.filterButtonTextActive
              ]}>
                {item === 'dia' ? 'Hoje' : item === 'semana' ? 'Semana' : 'Mês'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resumo Financeiro</Text>
          <View style={styles.cardsContainer}>
            <View style={[styles.card, styles.cardSales]}>
              <Text style={styles.cardTitle}>Total em Vendas</Text>
              <Text style={styles.cardValue}>R$ {relatorios.totalVendas.toFixed(2)}</Text>
              <Text style={styles.cardSubtitle}>{relatorios.totalVendasCount} vendas</Text>
            </View>
            
            <View style={[styles.card, styles.cardProfit]}>
              <Text style={styles.cardTitle}>Lucro Total</Text>
              <Text style={styles.cardValue}>R$ {relatorios.lucroTotal.toFixed(2)}</Text>
              <Text style={styles.cardSubtitle}>
                {relatorios.margemLucro.toFixed(1)}% de margem
              </Text>
            </View>

            <View style={[styles.card, styles.cardInventory]}>
              <Text style={styles.cardTitle}>Valor do Estoque</Text>
              <Text style={styles.cardValue}>R$ {relatorios.valorEstoque.toFixed(2)}</Text>
              <Text style={styles.cardSubtitle}>{produtos.length} produtos</Text>
            </View>

            <View style={[styles.card, styles.cardInvestment]}>
              <Text style={styles.cardTitle}>Investimento</Text>
              <Text style={styles.cardValue}>R$ {relatorios.totalCompras.toFixed(2)}</Text>
              <Text style={styles.cardSubtitle}>em compras</Text>
            </View>
          </View>
        </View>

        {/* Top Produtos */}
        {relatorios.topProdutos.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Top 5 Produtos Mais Vendidos</Text>
            <View style={styles.topProductsList}>
              {relatorios.topProdutos.map((produto, index) => (
                <View key={index} style={styles.productItem}>
                  <View style={styles.productRank}>
                    <Text style={styles.rankText}>#{index + 1}</Text>
                  </View>
                  <View style={styles.productInfo}>
                    <Text style={styles.productName} numberOfLines={1}>
                      {produto.nome}
                    </Text>
                    <Text style={styles.productDetails}>
                      {produto.quantidade} vendas • R$ {produto.receita.toFixed(2)}
                    </Text>
                    <Text style={styles.productProfit}>
                      Lucro: R$ {produto.lucro.toFixed(2)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Alertas de Estoque */}
        {(relatorios.estoqueBaixo.length > 0 || relatorios.estoqueZerado.length > 0) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Alertas de Estoque</Text>
            
            {relatorios.estoqueZerado.length > 0 && (
              <View style={[styles.alertCard, styles.alertCritical]}>
                <Text style={styles.alertTitle}>Produtos Esgotados</Text>
                {relatorios.estoqueZerado.map((produto, index) => (
                  <Text key={index} style={styles.alertText}>
                    • {produto.name} - 0 unidades
                  </Text>
                ))}
              </View>
            )}

            {relatorios.estoqueBaixo.length > 0 && (
              <View style={[styles.alertCard, styles.alertWarning]}>
                <Text style={styles.alertTitle}>Estoque Baixo</Text>
                {relatorios.estoqueBaixo.map((produto, index) => (
                  <Text key={index} style={styles.alertText}>
                    • {produto.name} - {produto.quantidade } unidades
                  </Text>
                ))}
              </View>
            )}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Estatísticas do Período</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{relatorios.totalVendasCount}</Text>
              <Text style={styles.statLabel}>Vendas Realizadas</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{relatorios.totalEntradasCount}</Text>
              <Text style={styles.statLabel}>Entradas</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{produtos.length}</Text>
              <Text style={styles.statLabel}>Produtos Cadastrados</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {relatorios.margemLucro.toFixed(1)}%
              </Text>
              <Text style={styles.statLabel}>Margem Média</Text>
            </View>
          </View>
        </View>

        {/* Ações */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ações</Text>
          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.actionButton} onPress={compartilharRelatorio}>
              <Text style={styles.actionButtonText}>📤 Compartilhar Relatório</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton} onPress={exportarDados}>
              <Text style={styles.actionButtonText}>📊 Exportar Dados</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Mensagem quando não há dados */}
        {movimentacoes.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>📈</Text>
            <Text style={styles.emptyTitle}>Nenhum dado disponível</Text>
            <Text style={styles.emptySubtitle}>
              Comece a cadastrar produtos e fazer vendas para gerar relatórios.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fafafa',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  filtersContainer: {
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 14,
    marginTop: 10,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  filtersTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  filters: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  filterButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    backgroundColor: '#f8f9fa',
    marginHorizontal: 4,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#e5b420ff',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  cardsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: '48%',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardSales: {
    backgroundColor: '#e3f2fd',
  },
  cardProfit: {
    backgroundColor: '#e8f5e8',
  },
  cardInventory: {
    backgroundColor: '#fff3e0',
  },
  cardInvestment: {
    backgroundColor: '#fce4ec',
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  cardValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  topProductsList: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  productItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  productRank: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e5b420ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  productDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  productProfit: {
    fontSize: 12,
    color: '#0adb61ff',
    fontWeight: '500',
  },
  alertCard: {
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  alertCritical: {
    backgroundColor: '#ffebee',
    borderLeftWidth: 4,
    borderLeftColor: '#f44336',
  },
  alertWarning: {
    backgroundColor: '#fff3e0',
    borderLeftWidth: 4,
    borderLeftColor: '#ff9800',
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  alertText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e5b420ff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',

  },
  actionButton: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 6,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
});
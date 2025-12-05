import React from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    FlatList 
} from 'react-native';
import { useProducts } from '../../Context/productsContext';

import Header from '../../components/Header';
import Balance from '../../components/Balance';
import Movements from '../../components/Movements';

export default function Saidas() {
  const { obterMovimentacoes, obterSaldo } = useProducts();

  const saidas = obterMovimentacoes('saida');
  const balance = obterSaldo();

  const sortedMovements = saidas.sort((a, b) => {
    const dateA = new Date(a.date.split('/').reverse().join('-'));
    const dateB = new Date(b.date.split('/').reverse().join('-'));
    return dateB - dateA;
  });

  return (
  <View style={styles.container}>
    <Header showUserButton={false} compact />
        
        <Balance saldo={balance.saldo} gastos={balance.gastos} />

        <View style={styles.movementsHeader}>
          <Text style={styles.title}>Saídas de Produtos</Text>
        </View>
        
        <View style={styles.listContainer}>
          {sortedMovements.length === 0 ? (
              <Text style={styles.emptyText}>Nenhuma saída cadastrada</Text>
          ) : (
              <FlatList
                  data={sortedMovements}
                  keyExtractor={(item) => String(item.id)}
                  showsVerticalScrollIndicator={false}
                  renderItem={({ item }) => <Movements data={item} />}
                  contentContainerStyle={styles.listContent}
              />
          )}
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fafafa',
    },
    movementsHeader: {
      paddingHorizontal: 14,
      paddingTop: 14,
      paddingBottom: 8,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    listContainer: {
        flex: 1,
        marginTop: 20,
        marginHorizontal: 14,
        marginBottom: 14,
    },
    listContent: {
        paddingBottom: 20,
    },
    emptyText: {
        textAlign: 'center',
        color: '#a09b9bff',
        fontSize: 16,
        marginTop: 20,
    },
});
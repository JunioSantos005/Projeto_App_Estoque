import { StyleSheet, Text, View, FlatList} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useProducts } from '../../Context/productsContext';

import Header from '../../components/Header';
import Balance from '../../components/Balance';
import Movements from '../../components/Movements';
import Actions from '../../components/Actions';

export default function Home() {
  const navigation = useNavigation();
  const { obterMovimentacoes, obterSaldo } = useProducts();

  const allMovements = obterMovimentacoes('todos');
  const balance = obterSaldo();

  const sortedMovements = allMovements.sort((a, b) => {
    const dateA = new Date(a.date.split('/').reverse().join('-'));
    const dateB = new Date(b.date.split('/').reverse().join('-'));
    return dateB - dateA;
  });

  return (
    <View style={styles.container}>
        <Header name="Inácio Junio / 202402411756" />
        
        <Balance saldo={balance.saldo} gastos={balance.gastos} />

        <Actions navigation={navigation} />

        <View style={styles.movementsHeader}>
          <Text style={styles.title}>Últimas movimentações</Text>
        </View>
        
        <View style={styles.listContainer}>
          {sortedMovements.length === 0 ? (
              <Text style={styles.emptyText}>Nenhuma movimentação cadastrada</Text>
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
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    listContainer: {
        flex: 1,
        marginHorizontal: 14,
        marginBottom: 14,
        marginTop: 20,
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
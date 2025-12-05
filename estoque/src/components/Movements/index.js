import React, { useState } from 'react';
import { 
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';

export default function Movements({ data }) {
    const [showValue, setShowValue] = useState(false);

 return (
    <TouchableOpacity style={styles.container} onPress={ () => setShowValue(!showValue) } >
        <Text style={styles.date}>{data.date} às {data.hora}</Text>

        <View style={styles.content}>
            <View style={styles.labelContainer}>
                <Text style={styles.label}>{data.label}</Text>
                
                {data.isUpdate && data.mudancas && data.mudancas.length > 0 && (
                    <View style={styles.changesContainer}>
                        {data.mudancas.map((change, index) => (
                            <Text key={index} style={styles.changeText}>
                                {change}
                            </Text>
                        ))}
                    </View>
                )}
                
                {/* Mostra as informações de venda se for uma saída com lucro */}
                {data.tipoMovimentacao === 'saida' && data.profit !== undefined && (
                    <View style={styles.saleInfoContainer}>
                        <Text style={styles.saleInfoText}>
                            Quantidade: {data.quantidade } | 
                            Lucro: R$ {data.profit.toFixed(2)}
                        </Text>
                    </View>
                )}
            </View>

            {showValue ? (
                <Text style={data.tipo === 1 ? styles.value : styles.expense}>
                    {data.tipo === 1 ? `R$ ${data.value}` : `- R$ ${data.value}`}
                </Text>
            ) : (
                <View style={styles.esconder}>
                </View>
            )}
        </View>
   </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginBottom: 24,
        borderBottomWidth: 0.5,
        borderBottomColor: '#a09b9bff',
        paddingBottom: 8,
    },
    content: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 2,
        marginBottom: 8,
    },
    labelContainer: {
        flex: 1,
        marginRight: 10,
    },
    date: {
        color: '#a09b9bff',
        fontWeight: 'bold',
        fontSize: 12,
        marginBottom: 4,
    },
    label: {
        fontWeight: 'bold',
        fontSize: 16,
        marginBottom: 4,
        color: '#333',
    },
    changesContainer: {
        marginTop: 4,
        marginBottom: 4,
        paddingLeft: 8,
    },
    changeText: {
        fontSize: 12,
        color: '#a09b9bff',
        fontStyle: 'italic',
        marginBottom: 2,
        lineHeight: 14,
    },
    saleInfoContainer: {
        marginTop: 4,
        marginBottom: 4,
    },
    saleInfoText: {
        fontSize: 12,
        color: '#666',
        fontStyle: 'italic',
    },
    value: {
        fontSize: 16,
        color: '#0adb61ff',
        fontWeight: 'bold',
        minWidth: 100,
        textAlign: 'right',
    },
    expense: {
        fontSize: 16,
        color: '#e74c3c',
        fontWeight: 'bold',
        minWidth: 100,
        textAlign: 'right',
    },
    esconder: {
        marginTop: 6,
        width: 80,
        height: 10,
        backgroundColor: '#e6e6e6ff',
        borderRadius: 8,
    },
});
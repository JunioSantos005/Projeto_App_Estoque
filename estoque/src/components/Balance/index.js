import React from "react";
import { 
    View,
    Text,
    StyleSheet,
 } from "react-native";

export default function Balance({ saldo, gastos }) {
    return (
        <View style={styles.container}>

            <View style={styles.item}>
                <Text style={styles.itemTitle}>Saldo em estoque</Text>
                <View style={styles.content}>
                    <Text style={styles.currencySymbol}>R$</Text>
                    <Text style={styles.balance}>
                        {saldo}
                    </Text>
                </View>
            </View>

            <View style={styles.item}>
                <Text style={styles.itemTitle}>Saídas</Text>
                <View style={styles.content}>
                    <Text style={styles.currencySymbol}>R$</Text>
                    <Text style={styles.expenses}>
                        {gastos}
                    </Text>
                </View>
            </View>

        </View> 
    );  
}   

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingStart: 18,
        paddingEnd: 18,
        marginTop: -24,
        marginStart: 14,
        marginEnd: 14,
        borderRadius: 4,
        paddingTop: 22,
        paddingBottom: 22,
        zIndex: 99,
    },
    item: {
        alignItems: 'center',
    },
    itemTitle: {
        fontSize: 18,
        color: '#a09b9bff',
        marginBottom: 8,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    currencySymbol: {
        color: '#dadada',
        marginRight: 6,
        fontSize: 18,
    },
    balance: {
        fontSize: 20,
        color: '#0adb61ff',
        fontWeight: 'bold',
    },
    expenses: {
        fontSize: 20,
        color: '#e74c3c',
        fontWeight: 'bold',
    },
});
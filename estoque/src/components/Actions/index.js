import React from 'react';
import { 
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView
 } from 'react-native';

import { AntDesign } from '@expo/vector-icons';

export default function Actions({ navigation }) {

    const handleProductsPress = () => {
        if (navigation) {
            navigation.navigate('Products');
        } else {
            console.warn('Navegação não disponível');
        }
    };

    const handleEntradasPress = () => {
        if (navigation) {
            navigation.navigate('Entradas');
        } else {
            console.warn('Navegação não disponível');
        }
    };

    const handleSaidasPress = () => {
        if (navigation) {
            navigation.navigate('Saidas');
        } else {
            console.warn('Navegação não disponível');
        }
    };

    const handleRelatoriosPress = () => {
        if (navigation) {
            navigation.navigate('Relatorios');
        } else {
            console.warn('Navegação não disponível');
        }
    };

 return (
   <ScrollView style={styles.container} horizontal={true} showsHorizontalScrollIndicator={false}>
       
        <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleProductsPress}
        >
            <View style={styles.areaButton}>
                <AntDesign name="database" size={26} color="#000" />
            </View>
            <Text style={styles.labelButton}>Produtos</Text>
        </TouchableOpacity>

        <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleEntradasPress}
        >
            <View style={styles.areaButton}>
                <AntDesign name="download" size={26} color="#0adb61ff" />
            </View>
            <Text style={styles.labelButton}>Entradas</Text>
        </TouchableOpacity>

        <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleSaidasPress}
        >
            <View style={styles.areaButton}>
                <AntDesign name="upload" size={26} color="#f11515ff" />
            </View>
            <Text style={styles.labelButton}>Saídas</Text>
        </TouchableOpacity>

        <TouchableOpacity 
            style={styles.actionButton}
            onPress={handleRelatoriosPress}
        >
            <View style={styles.areaButton}>
                <AntDesign name="area-chart" size={26} color="#000" />
            </View>
            <Text style={styles.labelButton}>Relatórios</Text>
        </TouchableOpacity>

   </ScrollView>
  );
}

const styles = StyleSheet.create({
    container: {
        maxHeight: 84,
        marginBottom: 14,
        marginTop: 18,
        paddingStart: 26,
    },
    actionButton: {
        alignItems: 'center',
        marginHorizontal: 30,
    },
    areaButton: {
        backgroundColor: '#ecf0f1',
        height: 60,
        width: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
    },
    labelButton: {
        marginTop: 4,
        textAlign: 'center',
        fontWeight: 'bold',
        fontSize: 14,
        width: '100%',
    }
});
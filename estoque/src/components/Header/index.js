import React, { useState, useRef } from 'react';
import {
    View,
    StyleSheet,
    Text, 
    StatusBar,
    TouchableOpacity,
    Modal,
    Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { useProducts } from '../../Context/productsContext';

export default function Header({ name, showUserButton = true, compact = false, showBackButton = false }) {
    const navigation = useNavigation();
    const { limparTodosDados } = useProducts();
    const statusBarHeight = StatusBar.currentHeight ? (StatusBar.currentHeight + (compact ? 12 : 22)) : (compact ? 52 : 64);
    const iconSize = compact ? 20 : 27;
    
    const [showClearDataButton, setShowClearDataButton] = useState(false);
    const [clickCount, setClickCount] = useState(0);
    const [lastClickTime, setLastClickTime] = useState(0);
    const clickTimerRef = useRef(null);

    const handleBackPress = () => {
        if (navigation.canGoBack()) {
            navigation.goBack();
        }
    };

    const handleUserButtonPress = () => {
        const now = Date.now();

        if (now - lastClickTime > 3000) {
            setClickCount(1);
        } else {
            const newCount = clickCount + 1;
            setClickCount(newCount);
            
            if (newCount >= 5) {
                setShowClearDataButton(true);
                setClickCount(0);
            }
        }
        
        setLastClickTime(now);
        
        if (clickTimerRef.current) {
            clearTimeout(clickTimerRef.current);
        }
        
        clickTimerRef.current = setTimeout(() => {
            setClickCount(0);
        }, 3000);
    };

    const handleClearDataPress = () => {
        Alert.alert(
            'LIMPAR DADOS',
            'Tem certeza que deseja limpar todos os dados do aplicativo?\n\nEsta ação não pode ser desfeita.',
            [
                {
                    text: 'Cancelar',
                    style: 'cancel',
                    onPress: () => setShowClearDataButton(false)
                },
                {
                    text: 'LIMPAR TUDO',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const result = await limparTodosDados();
                            
                            if (result.success) {
                                setShowClearDataButton(false);
                                Alert.alert(
                                    'Dados Limpos',
                                    'Todos os dados foram removidos com sucesso!',
                                    [{ 
                                        text: 'OK',
                                        onPress: () => {

                                            navigation.reset({
                                                index: 0,
                                                routes: [{ name: 'Home' }],
                                            });
                                        }
                                    }]
                                );
                            } else {
                                throw new Error(result.error);
                            }
                            
                        } catch (error) {
                            Alert.alert('Erro', 'Não foi possível limpar os dados');
                            setShowClearDataButton(false);
                        }
                    }
                }
            ]
        );
    };

    return (
        <>
            <View style={[styles.container, { paddingTop: statusBarHeight, paddingStart: compact ? 12 : 16, paddingEnd: compact ? 12 : 16, paddingBottom: compact ? 12 : 44 }]}>
                <View style={styles.content}>
                    {/* Botão Voltar */}
                    {showBackButton && (
                        <TouchableOpacity 
                            style={[styles.button, compact && styles.buttonCompact]} 
                            onPress={handleBackPress}
                        >
                            <Feather name="arrow-left" size={iconSize} color="#fff" />
                        </TouchableOpacity>
                    )}
                    
                    <Text style={[styles.username, compact && styles.usernameCompact]}>{name}</Text>
                    
                    {/* Botão Usuário*/}
                    {showUserButton ? (
                        <TouchableOpacity 
                            activeOpacity={0.9} 
                            style={[styles.buttonUser, compact && styles.buttonUserCompact]}
                            onPress={handleUserButtonPress}
                        >
                            <Feather name="user" size={iconSize} color="#fff" />
                        </TouchableOpacity>
                    ) : (
                        <View style={[styles.buttonUser, compact && styles.buttonUserCompact, styles.invisible]} />
                    )}
                </View>
            </View>

            {/* Modal para limpar os dados */}
            <Modal
                visible={showClearDataButton}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowClearDataButton(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.warningIcon}>
                            <Feather name="trash-2" size={50} color="#e74c3c" />
                        </View>
                        
                        <Text style={styles.modalTitle}>⚠️ LIMPAR DADOS</Text>
                        
                        <Text style={styles.modalText}>
                            Você ativou o modo de administração. Deseja limpar todos os dados do aplicativo?
                        </Text>
                        
                        <View style={styles.modalButtons}>
                            <TouchableOpacity 
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => setShowClearDataButton(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancelar</Text>
                            </TouchableOpacity>
                            
                            <TouchableOpacity 
                                style={[styles.modalButton, styles.clearButton]}
                                onPress={handleClearDataPress}
                            >
                                <Text style={styles.clearButtonText}>Limpar Dados</Text>
                            </TouchableOpacity>
                        </View>
                        
                        <Text style={styles.modalHint}>
                            Esta ação removerá todos os produtos, movimentações e relatórios.
                        </Text>
                    </View>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    container : {
        backgroundColor: '#e5b420ff',
        flexDirection: 'row',
    },
    content: {
        flex: 1,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    username: {
        color: '#fff',
        fontSize: 30,
        fontWeight: 'bold',
        flex: 1,
        textAlign: 'left',
    },
    usernameCompact: {
        fontSize: 18,
    },
    button: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 44 / 2,
    },
    buttonCompact: {
        width: 36,
        height: 36,
        borderRadius: 36 / 2,
    },
    buttonUser: {
        width: 44,
        height: 44,
        backgroundColor: 'rgba(255, 255, 255, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 44 / 2,
    },
    buttonUserCompact: {
        width: 36,
        height: 36,
        borderRadius: 36 / 2,
    },
    invisible: {
        backgroundColor: 'transparent',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 15,
        padding: 25,
        width: '100%',
        maxWidth: 400,
        alignItems: 'center',
    },
    warningIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#ffebee',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
        textAlign: 'center',
    },
    modalText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 25,
        lineHeight: 22,
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 20,
    },
    modalButton: {
        flex: 1,
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginHorizontal: 5,
    },
    cancelButton: {
        backgroundColor: '#ecf0f1',
    },
    clearButton: {
        backgroundColor: '#e74c3c',
    },
    cancelButtonText: {
        color: '#333',
        fontWeight: 'bold',
        fontSize: 16,
    },
    clearButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    modalHint: {
        fontSize: 12,
        color: '#a09b9bff',
        textAlign: 'center',
        fontStyle: 'italic',
        marginTop: 10,
    },
});
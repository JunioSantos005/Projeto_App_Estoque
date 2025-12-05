// src/pages/Products/index.js
import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    Alert,
    Modal,
} from 'react-native';
import { useProducts } from '../../Context/productsContext';

export default function Products() {
    const { produtos, addProduto, removerProduto, venderProduto, produtoPendente, confirmarAtualizacaoPreco, cancelarAtualizacaoPreco } = useProducts();
    const [productName, setProductName] = useState('');
    const [productQuantity, setProductQuantity] = useState('');
    const [precoCompra, setPurchasePrice] = useState('');
    const [precoVenda, setSalePrice] = useState('');
    const [sellQuantity, setSellQuantity] = useState('');
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showPriceModal, setShowPriceModal] = useState(false);

    const handleAddProduct = async () => {
        if (productName.trim() === '' || productQuantity.trim() === '' || precoCompra.trim() === '' || precoVenda.trim() === '') {
            Alert.alert('Erro', 'Preencha todos os campos');
            return;
        }

        if (isNaN(productQuantity) || parseInt(productQuantity) <= 0) {
            Alert.alert('Erro', 'Quantidade deve ser um número válido');
            return;
        }

        if (isNaN(precoCompra) || parseFloat(precoCompra) <= 0) {
            Alert.alert('Erro', 'Preço de compra deve ser um número válido');
            return;
        }

        if (isNaN(precoVenda) || parseFloat(precoVenda) <= 0) {
            Alert.alert('Erro', 'Preço de venda deve ser um número válido');
            return;
        }

        const result = await addProduto({
            name: productName,
            quantidade: productQuantity,
            precoCompra: precoCompra,
            precoVenda: precoVenda,
        });

        console.log('Resultado da adição:', result);

        if (result.tipo === 'confirmacao_preco_necessaria') {
            setShowPriceModal(true);
        } else if (result.sucesso) {
            clearForm();
            if (result.tipo === 'adicionado') {
                Alert.alert('✅ Sucesso', 'Produto cadastrado com sucesso!');
            } else if (result.tipo === 'atualizado') {
                Alert.alert('✅ Sucesso', 'Produto atualizado com sucesso!');
            }
        } else {
            Alert.alert('❌ Erro', 'Não foi possível adicionar o produto');
        }
    };

    const handlePriceConfirmation = (action) => {
        const result = confirmarAtualizacaoPreco(action);
        setShowPriceModal(false);
        
        if (result.sucesso) {
            clearForm();
            Alert.alert('✅ Sucesso', 'Produto atualizado com sucesso!');
        } else {
            Alert.alert('❌ Erro', 'Não foi possível atualizar o produto');
        }
    };

    const handleCancelPriceUpdate = () => {
        cancelarAtualizacaoPreco();
        setShowPriceModal(false);
        clearForm();
        Alert.alert('Cancelado', 'Operação cancelada. Os preços não foram alterados.');
    };

    const clearForm = () => {
        setProductName('');
        setProductQuantity('');
        setPurchasePrice('');
        setSalePrice('');
    };

    const handleSellClick = (produto) => {
        setSelectedProduct(produto);
        setSellQuantity('');
    };

    const handleSellProduct = async () => {
        if (!selectedProduct) return;

        if (sellQuantity.trim() === '' || isNaN(sellQuantity) || parseInt(sellQuantity) <= 0) {
            Alert.alert('Erro', 'Digite uma quantidade válida para venda');
            return;
        }

        const sucesso = await venderProduto(selectedProduct.id, parseInt(sellQuantity));
        if (sucesso) {
            Alert.alert('✅ Sucesso', `Venda de ${sellQuantity} unidade(s) de ${selectedProduct.name} realizada!`);
            setSellQuantity('');
            setSelectedProduct(null);
        } else {
            Alert.alert('❌ Erro', 'Quantidade em estoque insuficiente');
        }
    };

    const handleCancelSell = () => {
        setSelectedProduct(null);
        setSellQuantity('');
    };

    const handleRemoveProduct = (id, name) => {
        Alert.alert(
            'Remover Produto',
            `Tem certeza que deseja remover "${name}"?`,
            [
                { text: 'Cancelar', style: 'cancel' },
                { 
                    text: 'Remover', 
                    style: 'destructive',
                    onPress: async () => {
                        const sucesso = await removerProduto(id);
                        if (sucesso) {
                            Alert.alert('✅ Sucesso', 'Produto removido com sucesso!');
                        } else {
                            Alert.alert('❌ Erro', 'Não foi possível remover o produto');
                        }
                    }
                },
            ]
        );
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Cadastro de Produtos</Text>
            
            <View style={styles.form}>
                <TextInput
                    style={styles.input}
                    placeholder="Nome do produto"
                    value={productName}
                    onChangeText={setProductName}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Quantidade"
                    value={productQuantity}
                    onChangeText={setProductQuantity}
                    keyboardType="numeric"
                />
                <TextInput
                    style={styles.input}
                    placeholder="Preço de compra (ex: 19.90)"
                    value={precoCompra}
                    onChangeText={setPurchasePrice}
                    keyboardType="numeric"
                />
                <TextInput
                    style={styles.input}
                    placeholder="Preço de venda (ex: 25.90)"
                    value={precoVenda}
                    onChangeText={setSalePrice}
                    keyboardType="numeric"
                />
                <TouchableOpacity style={styles.addButton} onPress={handleAddProduct}>
                    <Text style={styles.addButtonText}>Adicionar Produto</Text>
                </TouchableOpacity>
            </View>

            {/* Modal de confirmação de preços */}
            <Modal
                visible={showPriceModal}
                transparent={true}
                animationType="slide"
                onRequestClose={handleCancelPriceUpdate}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Preços Diferentes Encontrados</Text>
                        
                        {produtoPendente && (
                            <>
                                <Text style={styles.modalText}>
                                    O produto "{produtoPendente.produtoExistente.name}" já existe com preços diferentes:
                                </Text>
                                
                                <View style={styles.priceComparison}>
                                    <View style={styles.priceRow}>
                                        <Text style={styles.priceLabel}>Preço de compra atual:</Text>
                                        <Text style={styles.priceValue}>R$ {produtoPendente.produtoExistente.precoCompra.toFixed(2)}</Text>
                                    </View>
                                    <View style={styles.priceRow}>
                                        <Text style={styles.priceLabel}>Novo preço de compra:</Text>
                                        <Text style={styles.priceValue}>R$ {parseFloat(produtoPendente.novoProduto.precoCompra).toFixed(2)}</Text>
                                    </View>

                                    <View style={{ height: 20 }} />
                                    
                                    <View style={styles.priceRow}>
                                        <Text style={styles.priceLabel}>Preço de venda atual:</Text>
                                        <Text style={styles.priceValue}>R$ {produtoPendente.produtoExistente.precoVenda.toFixed(2)}</Text>
                                    </View>
                                    <View style={styles.priceRow}>
                                        <Text style={styles.priceLabel}>Novo preço de venda:</Text>
                                        <Text style={styles.priceValue}>R$ {parseFloat(produtoPendente.novoProduto.precoVenda).toFixed(2)}</Text>
                                    </View>
                                </View>

                                <Text style={styles.modalQuestion}>O que deseja fazer?</Text>

                                <TouchableOpacity 
                                    style={styles.modalButton}
                                    onPress={() => handlePriceConfirmation('atualizar_ambos')}
                                >
                                    <Text style={styles.modalButtonText}>Atualizar ambos os preços</Text>
                                </TouchableOpacity>

                                <TouchableOpacity 
                                    style={styles.modalButton}
                                    onPress={() => handlePriceConfirmation('atualizar_compra')}
                                >
                                    <Text style={styles.modalButtonText}>Atualizar apenas preço de compra</Text>
                                </TouchableOpacity>

                                <TouchableOpacity 
                                    style={styles.modalButton}
                                    onPress={() => handlePriceConfirmation('atualizar_venda')}
                                >
                                    <Text style={styles.modalButtonText}>Atualizar apenas preço de venda</Text>
                                </TouchableOpacity>

                                <TouchableOpacity 
                                    style={[styles.modalButton, styles.cancelButton]}
                                    onPress={handleCancelPriceUpdate}
                                >
                                    <Text style={styles.modalButtonText}>Manter preços atuais</Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </View>
                </View>
            </Modal>

            <Text style={styles.subtitle}>Produtos em Estoque: {produtos.length}</Text>

            {/* Campo de quantidade para venda - aparece apenas quando um produto está selecionado */}
            {selectedProduct && (
                <View style={styles.sellContainer}>
                    <Text style={styles.sellTitle}>
                        Vendendo: {selectedProduct.name}
                    </Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Quantidade para venda"
                        value={sellQuantity}
                        onChangeText={setSellQuantity}
                        keyboardType="numeric"
                    />
                    <View style={styles.sellButtonsContainer}>
                        <TouchableOpacity 
                            style={styles.confirmSellButton}
                            onPress={handleSellProduct}
                        >
                            <Text style={styles.confirmSellButtonText}>Confirmar Venda</Text>
                        </TouchableOpacity>
                        <TouchableOpacity 
                            style={styles.cancelSellButton}
                            onPress={handleCancelSell}
                        >
                            <Text style={styles.cancelSellButtonText}>Cancelar</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            <FlatList
                data={produtos}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={styles.productItem}>
                        <View style={styles.productInfo}>
                            <Text style={styles.productName}>{item.name}</Text>
                            <Text style={[
                                styles.productQuantity,
                                item.quantidade === 0 && styles.quantityZero
                            ]}>
                                Quantidade: {item.quantidade}
                            </Text>
                            <Text style={styles.productDetails}>Compra: R$ {item.precoCompra.toFixed(2)}</Text>
                            <Text style={styles.productDetails}>Venda: R$ {item.precoVenda.toFixed(2)}</Text>
                            <Text style={styles.productDate}>Cadastrado em: {item.date} às {item.hora}</Text>
                        </View>
                        <View style={styles.buttonsContainer}>
                            <TouchableOpacity 
                                style={styles.sellButton}
                                onPress={() => handleSellClick(item)}
                            >
                                <Text style={styles.sellButtonText}>Vender</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                style={styles.removeButton}
                                onPress={() => handleRemoveProduct(item.id, item.name)}
                            >
                                <Text style={styles.removeButtonText}>Remover</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>Nenhum produto cadastrado</Text>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fafafa',
        padding: 16,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
        color: '#333',
    },
    subtitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        marginTop: 10,
        color: '#666',
    },
    form: {
        marginBottom: 20,
    },
    input: {
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 8,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#ddd',
        fontSize: 16,
    },
    addButton: {
        backgroundColor: '#0adb61ff',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
    },
    addButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    sellContainer: {
        backgroundColor: '#f8f9fa',
        padding: 15,
        borderRadius: 8,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    sellTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333',
        textAlign: 'center',
    },
    sellButtonsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    confirmSellButton: {
        backgroundColor: '#3498db',
        padding: 12,
        borderRadius: 6,
        flex: 1,
        marginRight: 5,
    },
    confirmSellButtonText: {
        color: '#fff',
        textAlign: 'center',
        fontWeight: 'bold',
    },
    cancelSellButton: {
        backgroundColor: '#e74c3c',
        padding: 12,
        borderRadius: 6,
        flex: 1,
        marginLeft: 5,
    },
    cancelSellButtonText: {
        color: '#fff',
        textAlign: 'center',
        fontWeight: 'bold',
    },
    productItem: {
        backgroundColor: '#fff',
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#ddd',
    },
    productInfo: {
        flex: 1,
    },
    productName: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    productQuantity: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 4,
    },
    quantityZero: {
        color: '#e74c3c',
        fontWeight: 'bold',
    },
    productDetails: {
        fontSize: 14,
        color: '#666',
        marginTop: 2,
    },
    productDate: {
        fontSize: 12,
        color: '#a09b9bff',
        marginTop: 5,
    },
    buttonsContainer: {
        flexDirection: 'column',
    },
    sellButton: {
        backgroundColor: '#3498db',
        padding: 8,
        borderRadius: 6,
        marginBottom: 5,
    },
    sellButtonText: {
        color: '#fff',
        textAlign: 'center',
        fontSize: 12,
        fontWeight: 'bold',
    },
    removeButton: {
        backgroundColor: '#e74c3c',
        textAlign: 'center',
        padding: 8,
        borderRadius: 6,
    },
    removeButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    emptyText: {
        textAlign: 'center',
        color: '#a09b9bff',
        fontSize: 16,
        marginTop: 20,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 20,
        width: '100%',
        maxWidth: 400,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        textAlign: 'center',
        color: '#333',
    },
    modalText: {
        fontSize: 16,
        marginBottom: 15,
        textAlign: 'center',
        color: '#666',
    },
    priceComparison: {
        backgroundColor: '#f8f9fa',
        padding: 15,
        borderRadius: 8,
        marginBottom: 15,
    },
    priceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    priceLabel: {
        fontSize: 14,
        color: '#666',
    },
    priceValue: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#333',
    },
    modalQuestion: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 15,
        textAlign: 'center',
        color: '#333',
    },
    modalButton: {
        backgroundColor: '#3498db',
        padding: 12,
        borderRadius: 6,
        marginBottom: 10,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: '#e74c3c',
    },
    modalButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,
    },
});
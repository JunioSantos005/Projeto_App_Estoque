import React, { createContext, useState, useContext, useEffect } from 'react';
import { initDatabase } from '../services/database';
import productRepository from '../services/productRepository';
import movementRepository from '../services/movementRepository';

const ProductsContext = createContext();

export const useProducts = () => {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error('useProducts deve ser usado dentro de um ProdutosProvider');
  }
  return context;
};

export const ProdutosProvider = ({ children }) => {
  const [produtos, setProdutos] = useState([]);
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [produtoPendente, setProdutoPendente] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [databaseReady, setDatabaseReady] = useState(false);

  // Inicializar banco de dados e carregar os dados
  useEffect(() => {
    const initializeData = async () => {
      try {
        console.log('🔧 Inicializando dados...');
        
        await initDatabase();
        setDatabaseReady(true);
        
        const produtosDB = await productRepository.getAllProducts();
        setProdutos(produtosDB);
        
        const movimentacoesDB = await movementRepository.getAllMovements();
        setMovimentacoes(movimentacoesDB);
        
        console.log('Dados carregados:', {
          produtos: produtosDB.length,
          movimentacoes: movimentacoesDB.length
        });
      } catch (error) {
        console.error('Erro ao inicializar dados:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeData();
  }, []);

  const addProduto = async (produto, acaoPreco = null) => {
    console.log('Iniciando adição de produto:', produto.name);
    
    try {
      const produtoNormalizado = {
        name: produto.name.trim(),
        quantidade: parseInt(produto.quantidade),
        precoCompra: parseFloat(produto.precoCompra),
        precoVenda: parseFloat(produto.precoVenda)
      };

      // Verifica se o produto já existe
      const produtoExistente = produtos.find(p => 
        p.name.toLowerCase() === produtoNormalizado.name.toLowerCase()
      );

      if (produtoExistente) {
        console.log('Produto já existe:', produtoExistente.name);
        
        // Verifica diferenças de preço
        const precoCompraDiferente = produtoNormalizado.precoCompra !== produtoExistente.precoCompra;
        const precoVendaDiferente = produtoNormalizado.precoVenda !== produtoExistente.precoVenda;
        
        if ((precoCompraDiferente || precoVendaDiferente) && !acaoPreco) {
          console.log('Precisa confirmar preços diferentes');
          setProdutoPendente({
            novoProduto: produtoNormalizado,
            produtoExistente: produtoExistente
          });
          return { 
            sucesso: false, 
            tipo: 'confirmacao_preco_necessaria'
          };
        }
        
        // Atualiza produto existente
        const quantidadeAtualizada = produtoExistente.quantidade + produtoNormalizado.quantidade;
        const produtoAtualizado = {
          ...produtoExistente,
          quantidade: quantidadeAtualizada
        };
        
        // Aplicar mudanças ao preço se necessário
        if (acaoPreco === 'atualizar_compra' || acaoPreco === 'atualizar_ambos') {
          produtoAtualizado.precoCompra = produtoNormalizado.precoCompra;
        }
        if (acaoPreco === 'atualizar_venda' || acaoPreco === 'atualizar_ambos') {
          produtoAtualizado.precoVenda = produtoNormalizado.precoVenda;
        }
        
        // Salvar no banco
        await productRepository.updateProduct(produtoAtualizado);

        setProdutos(prev => 
          prev.map(p => p.id === produtoExistente.id ? produtoAtualizado : p)
        );
        
        // Criar movimentação
        const movimentacao = {
          id: Math.random().toString(),
          label: `Produto atualizado: ${produto.name}`,
          value: (produtoNormalizado.precoCompra * produtoNormalizado.quantidade).toFixed(2).replace('.', ','),
          date: new Date().toLocaleDateString('pt-BR'),
          hora: new Date().toLocaleTimeString('pt-BR'),
          tipo: 1,
          produtoId: produtoExistente.id,
          tipoMovimentacao: 'entrada',
          quantidade: produtoNormalizado.quantidade,
          custo: produtoNormalizado.precoCompra * produtoNormalizado.quantidade,
          isUpdate: true,
          mudancas: []
        };
        
        await movementRepository.addMovement(movimentacao);
        setMovimentacoes(prev => [...prev, movimentacao]);
        
        setProdutoPendente(null);
        
        console.log('Produto atualizado com sucesso');
        return { 
          sucesso: true, 
          tipo: 'atualizado'
        };
        
      } else {
        // Cria um novo produto
        const novoProduto = {
          id: Math.random().toString(),
          name: produtoNormalizado.name,
          quantidade: produtoNormalizado.quantidade,
          precoCompra: produtoNormalizado.precoCompra,
          precoVenda: produtoNormalizado.precoVenda,
          date: new Date().toLocaleDateString('pt-BR'),
          hora: new Date().toLocaleTimeString('pt-BR')
        };
        
        // Salvar no banco
        const result = await productRepository.addProduct(novoProduto);
        
        if (!result.success) {
          console.error('Falha ao salvar no banco');
          return { 
            sucesso: false, 
            tipo: 'erro_banco' 
          };
        }

        setProdutos(prev => [...prev, novoProduto]);
        
        // Cria movimentação
        const movimentacao = {
          id: Math.random().toString(),
          label: `Produto adicionado: ${produto.name}`,
          value: (produtoNormalizado.precoCompra * produtoNormalizado.quantidade).toFixed(2).replace('.', ','),
          date: novoProduto.date,
          hora: novoProduto.hora,
          tipo: 1,
          produtoId: novoProduto.id,
          tipoMovimentacao: 'entrada',
          quantidade: produtoNormalizado.quantidade,
          custo: produtoNormalizado.precoCompra * produtoNormalizado.quantidade,
          isUpdate: false
        };
        
        await movementRepository.addMovement(movimentacao);
        setMovimentacoes(prev => [...prev, movimentacao]);
        
        console.log('Produto adicionado com sucesso');
        return { 
          sucesso: true, 
          tipo: 'adicionado'
        };
      }
    } catch (error) {
      console.error('Erro ao adicionar produto:', error);
      return { 
        sucesso: false, 
        tipo: 'erro',
        mensagem: error.message 
      };
    }
  };

  const confirmarAtualizacaoPreco = (acaoPreco) => {
    if (!produtoPendente) {
      return { sucesso: false, tipo: 'erro', mensagem: 'Nenhum produto pendente' };
    }
    return addProduto(produtoPendente.novoProduto, acaoPreco);
  };

  const cancelarAtualizacaoPreco = () => {
    setProdutoPendente(null);
    return { sucesso: true, tipo: 'cancelado' };
  };

  const venderProduto = async (produtoId, quantidade) => {
    try {
      const produto = produtos.find(p => p.id === produtoId);
      if (!produto || produto.quantidade < quantidade) {
        return false;
      }

      const novaQuantidade = produto.quantidade - quantidade;
  
      await productRepository.updateProductQuantity(produtoId, novaQuantidade);
      
      setProdutos(prev => 
        prev.map(p => 
          p.id === produtoId ? { ...p, quantidade: novaQuantidade } : p
        )
      );
      
      // Calcular valores
      const custoTotal = produto.precoCompra * quantidade;
      const receitaTotal = produto.precoVenda * quantidade;
      const lucro = receitaTotal - custoTotal;
      
      // Cria movimentação
      const movimentacao = {
        id: Math.random().toString(),
        label: `Vendido: ${produto.name}`,
        value: receitaTotal.toFixed(2).replace('.', ','),
        date: new Date().toLocaleDateString('pt-BR'),
        hora: new Date().toLocaleTimeString('pt-BR'),
        tipo: 0,
        produtoId: produto.id,
        tipoMovimentacao: 'saida',
        quantidade: quantidade,
        custo: custoTotal,
        revenue: receitaTotal,
        profit: lucro,
        isUpdate: false
      };
      
      await movementRepository.addMovement(movimentacao);
      setMovimentacoes(prev => [...prev, movimentacao]);
      
      return true;
    } catch (error) {
      console.error('Erro ao vender produto:', error);
      return false;
    }
  };

  const removerProduto = async (id) => {
    try {
      const produto = produtos.find(p => p.id === id);
      if (produto) {

        const movimentacao = {
          id: Math.random().toString(),
          label: `Produto removido: ${produto.name}`,
          value: (produto.precoCompra * produto.quantidade).toFixed(2).replace('.', ','),
          date: new Date().toLocaleDateString('pt-BR'),
          hora: new Date().toLocaleTimeString('pt-BR'),
          tipo: 0,
          produtoId: produto.id,
          tipoMovimentacao: 'saida',
          quantidade: produto.quantidade,
          custo: produto.precoCompra * produto.quantidade,
          isUpdate: false
        };
        
        await movementRepository.addMovement(movimentacao);
        setMovimentacoes(prev => [...prev, movimentacao]);
      }
      
      // Remover do banco
      await productRepository.deleteProduct(id);
      
      setProdutos(prev => prev.filter(p => p.id !== id));
      
      return true;
    } catch (error) {
      console.error('Erro ao remover produto:', error);
      return false;
    }
  };

  const obterMovimentacoes = (tipo = 'todos') => {
    if (tipo === 'entrada') {
      return movimentacoes.filter(m => m.tipoMovimentacao === 'entrada');
    } else if (tipo === 'saida') {
      return movimentacoes.filter(m => m.tipoMovimentacao === 'saida');
    }
    return movimentacoes;
  };

  const obterSaldo = () => {
    const saldoEstoque = produtos.reduce((total, produto) => {
      return total + (produto.precoCompra * produto.quantidade);
    }, 0);

    const saidas = movimentacoes
      .filter(m => m.tipo === 0)
      .reduce((total, m) => {
        return total + parseFloat(m.value.replace(',', '.'));
      }, 0);

    return {
      saldo: saldoEstoque.toFixed(2),
      gastos: saidas.toFixed(2)
    };
  };

  const recarregarDados = async () => {
    try {
      setIsLoading(true);
      const produtosDB = await productRepository.getAllProducts();
      const movimentacoesDB = await movementRepository.getAllMovements();
      
      setProdutos(produtosDB);
      setMovimentacoes(movimentacoesDB);
    } catch (error) {
      console.error('Erro ao recarregar dados:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const limparTodosDados = async () => {
    try {
      console.log('🧹 Iniciando limpeza de todos os dados...');
      
      const produtosDB = await productRepository.getAllProducts();
      for (const produto of produtosDB) {
        await productRepository.deleteProduct(produto.id);
      }

      const movimentacoesDB = await movementRepository.getAllMovements();
      for (const movimento of movimentacoesDB) {
      }
      
      setProdutos([]);
      setMovimentacoes([]);
      setProdutoPendente(null);
      
      console.log('Todos os dados foram limpos com sucesso');
      
      return { 
        success: true, 
        message: 'Dados limpos com sucesso' 
      };
      
    } catch (error) {
      console.error('Erro ao limpar dados:', error);
      return { 
        success: false, 
        error: error.message 
      };
    }
  };

  return (
    <ProductsContext.Provider value={{
      produtos,
      movimentacoes,
      produtoPendente,
      isLoading,
      databaseReady,
      addProduto,
      confirmarAtualizacaoPreco,
      cancelarAtualizacaoPreco,
      venderProduto,
      removerProduto,
      obterMovimentacoes,
      obterSaldo,
      recarregarDados,
      limparTodosDados
    }}>
      {children}
    </ProductsContext.Provider>
  );
};
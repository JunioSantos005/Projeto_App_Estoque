import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'react-native';

// Import dos Providers
import { ProdutosProvider } from './src/Context/productsContext';

// Import das Telas
import Home from './src/pages/Home';
import Products from './src/pages/Products';
import Entradas from './src/pages/Entradas';
import Saidas from './src/pages/Saidas';
import Relatorios from './src/pages/Relatorios';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <ProdutosProvider>
      <NavigationContainer>
        <StatusBar 
          barStyle="dark-content"
          backgroundColor="#e5b420ff"
          translucent={true}
        />
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerShown: true,
            headerStyle: {
              backgroundColor: '#e5b420ff',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            headerBackTitle: 'Voltar',
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen 
            name="Home" 
            component={Home}
            options={{
              headerShown: false,
            }}
          />
          <Stack.Screen 
            name="Products" 
            component={Products}
            options={{
              title: 'Cadastro de Produtos',
            }}
          />
          <Stack.Screen 
            name="Entradas" 
            component={Entradas}
            options={{
              title: 'Entradas de Produtos',
            }}
          />
          <Stack.Screen 
            name="Saidas" 
            component={Saidas}
            options={{
              title: 'Saídas de Produtos',
            }}
          />
          <Stack.Screen 
            name="Relatorios" 
            component={Relatorios}
            options={{
              title: 'Relatórios',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </ProdutosProvider>
  );
}
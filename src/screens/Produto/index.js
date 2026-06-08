// Importa a barra de status do Expo
import { StatusBar } from 'expo-status-bar';

import ProdutoScreenEditar from './editarProduto';

// Hooks do React para estado, efeitos e memorização de funções
import { useState, useEffect, useCallback } from 'react';

// Componentes básicos de interface do React Native
import { StyleSheet, Text, View, TouchableOpacity, FlatList, Alert, Image } from 'react-native';

// Hooks de navegação entre telas
import { useNavigation, useFocusEffect } from '@react-navigation/native';

// Função para inicializar o banco de dados
import api from '../../api/api';

export default function ProdutoScreen() {
  // Hook para navegação
  const navigation = useNavigation();

  // Instância do repositório de produtos
  const produtoRep = api();

  // Estado que armazena a lista de produtos
  const [produtos, setProdutos] = useState([]);

  // Executa ao montar o componente (uma única vez)
  useEffect(() => {
    try {
      const setup = async () => {
        // Carrega os dados iniciais
        await loadData();
      }
      setup();
    } catch (error) {
      console.log(error);
      Alert.alert('Ocorreu um erro');
    }
  }, []);

  // Executa sempre que a tela ganha foco
  useFocusEffect(
    useCallback(() => {
      async function load() {
        await loadData(); // Atualiza a lista ao voltar para a tela
      }
      load();
    }, [])
  );

  // Função para carregar todos os produtos do banco
  async function loadData() {
    // Linha de teste para deletar produto específico (comentada)
    // await produtoRep.delete(1);

    const data = await api.get("/produtos/detalhes"); // Busca todos os produtos
    console.log(data.data.result); // Debug opcional

    setProdutos(data.data.result); // Atualiza o estado com os produtos
  }

  async function handleDelete(id) {
    // Exibe alerta de confirmação
    console.log(id)
    Alert.alert('Confirmação', 'Deseja realmente excluir esta categoria?',
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              // Validação básica do ID
              if (!id || id <= 0) {
                Alert.alert('Atencão', 'ID do produto é inválido');
                return
              }
              // Executa exclusão
              await api.delete(`/produtos/${id}`);
              await loadData();
              Alert.alert(
                "Sucesso",
                "Produto excluído com sucesso!"
              );
            } catch (error) {
              if (error?.message?.includes('FOREIGN KEY constraint failed')) {
                Alert.alert(
                  "Exclusão bloqueada",
                  "Essa produto possui pedidos vinculados."
                );
              } else {
                Alert.alert(
                  "Erro",
                  error.response?.data?.message ||
                  error.message ||
                  "Não foi possível excluir o produto.");
              }
            }
          }
        }])

      }
    async function editarProduto(item) {
      try {
        // Validação se item foi selecionado
        if (!item) {
          Alert.alert('Atencão', 'Selecione um produto para editar');
          return
        }

        // Navega para tela de edição passando o item
        navigation.navigate("ProdutoScreenEditar", item)

      } catch (error) {
        // Tratamento de erro (mensagem reaproveitada)
        if (error?.message?.includes('FOREIGN KEY constraint failed')) {
          Alert.alert(
            "Exclusão bloqueada",
            "Essa produto possui pedidos vinculados."
          );
        } else {
          Alert.alert("Erro", "Não foi possível excluir o produto.");
        }
      }
    

  }
  // Renderização da tela
  return (
    <View style={styles.container}>
      <StatusBar style="auto" />

      {/* Cabeçalho da tela */}
      <View style={styles.header}>
        <Text style={styles.titleScreen}>Gestão de produtos</Text>

        {/* Botão para adicionar novo produto */}
        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('ProdutoScreenIncluir')}>
          <Text style={styles.addButtonText}>+ Novo</Text>
        </TouchableOpacity>
      </View>

      {/* Lista de produtos */}
      <FlatList
        data={produtos}
        keyExtractor={(item) => String(item.ProdutoId)} // Define chave única
        contentContainerStyle={{ paddingBottom: 20 }}
        renderItem={({ item }) => (



          <View style={styles.card}>

            {/* Barra lateral decorativa */}
            <View style={styles.sideBar} />

            <View style={styles.cardInner}>

              <Image
                source={{ uri: item.CaminhoImagem }}
                style={styles.imagemProduto}
                resizeMode="contain"
              />

              <View style={styles.cardContent}>
                {/* Exibição dos dados do produto */}
                <Text style={styles.title}>ID: {item.ProdutoId}</Text>
                <Text style={styles.title}>Produto: {item.ProdutoNome}</Text>
                <Text style={styles.title}>Valor R$: {item.Valor}</Text>
                <Text style={styles.title}>Categoria: {item.CategoriaNome}</Text>
              </View>

              {/* Área de ações */}
              <View style={styles.actions}>

                {/* Botão de editar */}
                <TouchableOpacity
                  style={[styles.iconButton]}
                  onPress={() => editarProduto(item)}
                >
                  <Text style={styles.iconText}>✏️ Editar</Text>
                </TouchableOpacity>

                {/* Botão de excluir */}
                <TouchableOpacity
                  style={[styles.iconButton]}
                  onPress={() => handleDelete(item.ProdutoId)}
                >
                  <Text style={styles.iconText}>🗑️ Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>

          </View>
        )}
      />
    </View>
  );
}

// Estilos da tela
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  // Barra lateral laranja decorativa
  sideBar: {
    width: 6,
    backgroundColor: "#FF9800",
  },

  cardInner: {
    flex: 1,
    padding: 16,
  },

  // Cabeçalho da tela
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 20,
  },

  titleScreen: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1E293B",
  },

  // Botão de adicionar
  addButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },

  addButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },

  // Card de cada produto
  card: {
    flexDirection: 'row',
    width: '95%',
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginTop: 12,
    marginHorizontal: 10,
    overflow: 'hidden',

    // Sombra iOS
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },

    // Sombra Android
    elevation: 4,
  },

  cardContent: {
    marginBottom: 12,
  },

  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },

  // Área dos botões
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },

  imagemProduto: {
    width: 100,
    height: 100,
    alignSelf: 'center',
    marginBottom: 10,
  },
});
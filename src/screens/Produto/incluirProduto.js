
// como minha api exige colocar uma imagem no banco, precisei inserir um meio de inserção de imagens no sistema de cadastro de produtos
import * as ImagePicker from 'expo-image-picker';
//setei o * pra ser a chamada do imagepicker, biblioteca pra inserir imagem do sistema para exportação


// Importa a barra de status do Expo
import { StatusBar } from 'expo-status-bar';

// Hook para navegação entre telas
import { useNavigation } from '@react-navigation/native';

// Hooks de estado e ciclo de vida
import { useState, useEffect } from 'react';

// Componentes de interface do React Native
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert } from 'react-native';

// Componente de seleção (dropdown)
import { Picker } from '@react-native-picker/picker';

import api from '../../api/api';

export default function ProdutoScreenIncluir() {
  // Hook de navegação
  const navigation = useNavigation();

  // Estados do formulário
  const [imagem, setImagem] = useState(null);
  const [nomeProduto, setNomeProduto] = useState(); // Nome do produto
  const [valorProduto, setValorProduto] = useState(); // Valor do produto
  const [categorias, setCategorias] = useState([]); // Lista de categorias
  const [categoriaId, setCategoriaId] = useState(null); // Categoria selecionada

  // Instâncias dos repositórios
  const produtoEcategoriaRep = api;


  // Executa ao montar a tela
  useEffect(() => {
    async function setup() {
      try {
        const result = await produtoEcategoriaRep.get("/categorias");
        console.log(result.data.result);
        setCategorias(result.data.result);
      } catch (error) {
        console.log(error);
        Alert.alert('Ocorreu um erro');
      }
    }

    setup();
  }, []);

  // Função responsável por salvar o produto
  function salvar() {

    const formData = new FormData();


    formData.append('nome', nomeProduto);
    formData.append('valor', valorProduto)
    formData.append('idCategoria', categoriaId)

    if (!imagem) {
      Alert.alert("Erro!!", "Insira uma imagem ao produto!!!")
    }

    if (imagem) {
      formData.append('image', {
        uri: imagem.uri,
        name: imagem.fileName || imagem.uri.split('/').pop(),
        type: imagem.mimeType,
      });
    }

    // Validação do nome
    if (!nomeProduto || nomeProduto.trim().length < 3) {
      Alert.alert('Atencão', 'Informe corretamente o nome do produto');
      return
    }

    // Validação da categoria
    if (!categoriaId) {
      Alert.alert('Atenção', 'Selecione uma categoria');
      return
    }

    // Validação do valor
    if (!valorProduto || valorProduto <= 0) {
      Alert.alert('Atenção', 'Informe um valor');
      return;
    }

    // Cria o produto no banco
    produtoEcategoriaRep.post("/produtos", formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

    // Volta para a tela anterior
    navigation.goBack();
  }
  //função pra selecionar a imagem do sistema para mandar para a api
  async function selecionarImagem() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setImagem(result.assets[0]);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Incluir Produto</Text>
      <StatusBar style="auto" />

      {/* Campo para nome do produto */}
      <TextInput
        placeholder="Digite o nome do produto"
        value={nomeProduto}
        onChangeText={setNomeProduto}
        style={styles.input}
      />

      {/* Campo para valor do produto */}
      <TextInput
        placeholder="Digite valor do produto"
        value={valorProduto}
        style={styles.input}
        keyboardType="numeric"
        onChangeText={(text) => {

          // Remove tudo que não for número ou ponto decimal
          const cleaned = text.replace(/[^0-9.]/g, '');

          // Evita mais de um ponto decimal (ex: 10.5.3)
          const parts = cleaned.split('.');
          if (parts.length > 2) return;

          // Atualiza o estado com valor válido
          setValorProduto(cleaned);
        }}
      />


      <TouchableOpacity
        style={styles.inputImage}
        onPress={selecionarImagem}
      >
        <Text>
          {imagem ? 'Imagem selecionada' : 'Selecionar imagem'}
        </Text>
      </TouchableOpacity>

      {/* Container do seletor de categoria */}
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={categoriaId}
          onValueChange={(itemValue) => setCategoriaId(itemValue)}
          style={styles.picker}
        >
          {/* Opção padrão */}
          <Picker.Item label='Selecione uma categoria' value={null} />

          {/* Lista dinâmica de categorias */}
          {categorias.map((cat) => (
            <Picker.Item
              key={cat.Id}
              label={cat.Nome}
              value={cat.Id}
            />
          ))}
        </Picker>
      </View>

      {/* Botão de cancelar */}
      <TouchableOpacity
        style={[styles.button, styles.cancelButton]}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.textButton}>Cancelar</Text>
      </TouchableOpacity>

      {/* Botão de salvar */}
      <TouchableOpacity
        style={[styles.button, styles.saveButton]}
        onPress={salvar}
      >
        <Text style={[styles.textButton, { color: '#fff' }]}>Salvar</Text>
      </TouchableOpacity>

    </View>
  );
}

// Estilos da tela
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
  },

  // Título da tela
  titulo: {
    marginTop: 25,
    marginBottom: 25,
    fontSize: 16,
    fontWeight: 'bold'
  },

  // Estilo dos inputs
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    padding: 10,
    marginBottom: 16,
    width: '95%',
    height: 50
  },

  // Área de ações (não usada diretamente aqui)
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },

  // Estilo base dos botões
  button: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    marginLeft: 8,
    width: '95%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10
  },

  // Botão cancelar
  cancelButton: {
    backgroundColor: "#eee",
  },

  // Botão salvar
  saveButton: {
    backgroundColor: "#4CAF50",
  },

  // Container do Picker (dropdown)
  pickerContainer: {
    width: '95%',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    marginBottom: 16,
  },

  // Texto dos botões
  textButton: {
    fontSize: 16
  },
  inputImage: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    justifyContent: "center",
    alignContent: "center",
    padding: 10,
    marginBottom: 16,
    width: '95%',
    height: 50
  },

});
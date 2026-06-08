// como minha api exige colocar uma imagem no banco, precisei inserir um meio de inserção de imagens no sistema de edição de produtos
import * as ImagePicker from 'expo-image-picker';
// Importa a barra de status do Expo
import { StatusBar } from 'expo-status-bar';
// Hook para navegação entre telas
import { useNavigation, useRoute } from '@react-navigation/native';
// Hooks de estado e ciclo de vida
import { useState, useEffect } from 'react';
// Componentes de interface do React Native
import {
    StyleSheet,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    Alert
} from 'react-native';
// Componente de seleção (dropdown)
import { Picker } from '@react-native-picker/picker';

import api from '../../api/api';

export default function ProdutoScreenEditar() {

    // Hook para acessar parâmetros recebidos pela navegação
    const route = useRoute();

    // Hook de navegação
    const navigation = useNavigation();

    // Estados do formulário
    const [idProduto, setIdProduto] = useState(null);
    const [imagem, setImagem] = useState(null);
    const [nomeProduto, setNomeProduto] = useState('');
    const [valorProduto, setValorProduto] = useState('');
    const [categorias, setCategorias] = useState([]);
    const [categoriaId, setCategoriaId] = useState(null);

    // Carrega categorias
    useEffect(() => {
        async function setup() {
            try {

                const result = await api.get('/categorias');

                setCategorias(result.data.result);

            } catch (error) {
                console.log(error);
                Alert.alert('Erro', 'Não foi possível carregar categorias');
            }
        }

        setup();
    }, []);

    // Recebe os dados enviados pela tela anterior
    useEffect(() => {

        if (route.params) {

            setIdProduto(route.params.ProdutoId);

            setNomeProduto(route.params.ProdutoNome);

            setValorProduto(
                route.params.Valor
                    ? String(route.params.Valor)
                    : ''
            );

            setCategoriaId(route.params.CategoriaId);
        }

    }, [route.params]);

    // Função responsável por salvar edição
    async function salvar() {

        try {

            // Validação do ID
            if (!idProduto || idProduto <= 0) {
                Alert.alert(
                    'Atenção',
                    'Verifique o ID do produto'
                );
                return;
            }

            // Validação do nome
            if (!nomeProduto || nomeProduto.trim().length < 3) {
                Alert.alert(
                    'Atenção',
                    'Informe corretamente o nome do produto'
                );
                return;
            }

            // Validação do valor
            if (!valorProduto || Number(valorProduto) <= 0) {
                Alert.alert(
                    'Atenção',
                    'Informe um valor válido'
                );
                return;
            }

            // Validação da categoria
            if (!categoriaId) {
                Alert.alert(
                    'Atenção',
                    'Selecione uma categoria'
                );
                return;
            }

            const formData = new FormData();

            formData.append('nome', nomeProduto);
            formData.append('valor', valorProduto);
            formData.append('idCategoria', categoriaId);

            // Adiciona imagem apenas se o usuário selecionar uma nova
            if (imagem) {
                formData.append('image', {
                    uri: imagem.uri,
                    name: imagem.fileName || imagem.uri.split('/').pop(),
                    type: imagem.mimeType,
                });
            }

            const response = await api.put(
                `/produtos?id=${idProduto}`,
                formData,
                {headers: {
                    'Content-Type':'multipart/form-data'
                }}
            );
            console.log(response.data);
            Alert.alert(
                'Sucesso',
                'Produto editado com sucesso!'
            );
            navigation.goBack();
        } catch (error) {
            console.log(error);
            Alert.alert(
                'Erro',
                error?.response?.data?.message ||
                'Não foi possível editar o produto.'
            );
        }
    }
    // Função para selecionar imagem
    async function selecionarImagem() {
        const result =
            await ImagePicker.launchImageLibraryAsync({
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
            <Text style={styles.titulo}>
                Editar Produto
            </Text>
            <StatusBar style="auto" />
            {/* ID Produto */}
            <TextInput
                value={
                    idProduto
                        ? String(idProduto)
                        : ''
                }
                onChangeText={(text) =>
                    setIdProduto(Number(text))
                }
                style={styles.input}
            />
            {/* Nome */}
            <TextInput
                placeholder="Digite o nome do produto"
                value={nomeProduto}
                onChangeText={setNomeProduto}
                style={styles.input}
            />
            {/* Valor */}
            <TextInput
                placeholder="Digite o valor"
                value={valorProduto}
                keyboardType="numeric"
                style={styles.input}
                onChangeText={(text) => {
                    const cleaned =
                        text.replace(/[^0-9.]/g, '');
                    const parts =
                        cleaned.split('.');
                    if (parts.length > 2) return;
                    setValorProduto(cleaned);
                }}
            />
            {/* Imagem */}
            <TouchableOpacity
                style={styles.inputImage}
                onPress={selecionarImagem}
            >
                <Text>
                    {imagem? 'Imagem selecionada': 'Selecionar nova imagem'}
                </Text>
            </TouchableOpacity>
            {/* Categoria */}
            <View style={styles.pickerContainer}>
                <Picker
                    selectedValue={categoriaId}
                    onValueChange={(itemValue) =>
                        setCategoriaId(itemValue)
                    }
                >
                    <Picker.Item
                        label="Selecione uma categoria"
                        value={null}
                    />
                    {categorias.map((cat) => (
                        <Picker.Item
                            key={cat.Id}
                            label={cat.Nome}
                            value={cat.Id}
                        />
                    ))}
                </Picker>
            </View>
            {/* Cancelar */}
            <TouchableOpacity
                style={[
                    styles.button,
                    styles.cancelButton
                ]}
                onPress={() => navigation.goBack()}
            >
                <Text style={styles.textButton}>Cancelar</Text>
            </TouchableOpacity>

            {/* Salvar */}
            <TouchableOpacity
                style={[
                    styles.button,
                    styles.saveButton
                ]}
                onPress={salvar}
            >
                <Text
                    style={[
                        styles.textButton,
                        { color: '#fff' }
                    ]}
                >
                    Salvar
                </Text>
            </TouchableOpacity>

        </View>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
    },

    titulo: {
        marginTop: 25,
        marginBottom: 25,
        fontSize: 16,
        fontWeight: 'bold'
    },

    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 10,
        padding: 10,
        marginBottom: 16,
        width: '95%',
        height: 50
    },

    button: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderRadius: 8,
        width: '95%',
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10
    },

    cancelButton: {
        backgroundColor: '#eee'
    },

    saveButton: {
        backgroundColor: '#4CAF50'
    },

    pickerContainer: {
        width: '95%',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 12,
        marginBottom: 16
    },

    textButton: {
        fontSize: 16
    },

    inputImage: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 10,
        justifyContent: 'center',
        padding: 10,
        marginBottom: 16,
        width: '95%',
        height: 50
    }
});
import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { Address } from '@/lib/geocoding';
import { Ionicons } from '@expo/vector-icons';

interface MapAddressPickerProps {
    visible: boolean;
    onClose: () => void;
    onAddressSelected: (address: Address) => void;
}

export const MapAddressPicker: React.FC<MapAddressPickerProps> = ({ visible, onClose }) => {
    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Ionicons name="close" size={24} color="black" />
                    </TouchableOpacity>
                </View>
                <View style={styles.content}>
                    <Text style={styles.text}>
                        Interactive Map is not supported in Web Preview.
                        Please use Expo Go on a real device to test Geolocation and Maps.
                    </Text>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f0f0f0',
    },
    header: {
        position: 'absolute',
        top: 50,
        left: 20,
        zIndex: 10,
    },
    closeButton: {
        backgroundColor: 'white',
        padding: 10,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    text: {
        color: '#666',
        textAlign: 'center',
        fontSize: 16,
        marginTop: 20
    }
});

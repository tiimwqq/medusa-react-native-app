цimport React, { useState, useEffect } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, Text, ActivityIndicator, Alert } from 'react-native';
import MapView, { Marker, UrlTile, MapPressEvent, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { Address, reverseGeocode } from '@/lib/geocoding';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Ionicons } from '@expo/vector-icons';

interface MapAddressPickerProps {
    visible: boolean;
    onClose: () => void;
    onAddressSelected: (address: Address) => void;
}

export const MapAddressPicker: React.FC<MapAddressPickerProps> = ({ visible, onClose, onAddressSelected }) => {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    const [region, setRegion] = useState<Region>({
        latitude: 51.505,
        longitude: -0.09,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
    });
    const [marker, setMarker] = useState<{ latitude: number; longitude: number } | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (visible) {
            (async () => {
                let { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') {
                    Alert.alert('Permission denied', 'Allow location access to find your address.');
                    return;
                }

                let location = await Location.getCurrentPositionAsync({});
                const coords = {
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                };
                setRegion({
                    ...coords,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                });
                setMarker(coords);
            })();
        }
    }, [visible]);

    const handlePress = (e: MapPressEvent) => {
        setMarker(e.nativeEvent.coordinate);
    };

    const handleConfirm = async () => {
        if (!marker) return;
        setLoading(true);
        const address = await reverseGeocode(marker.latitude, marker.longitude);
        setLoading(false);

        if (address) {
            onAddressSelected(address);
            onClose();
        } else {
            Alert.alert("Error", "Could not fetch address details.");
        }
    };

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
            <View style={styles.container}>
                <MapView
                    style={styles.map}
                    region={region}
                    onRegionChangeComplete={setRegion}
                    onPress={handlePress}
                    rotateEnabled={false}
                >
                    <UrlTile
                        urlTemplate="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        maximumZ={19}
                        flipY={false}
                    />
                    {marker && (
                        <Marker
                            coordinate={marker}
                            draggable
                            onDragEnd={(e) => setMarker(e.nativeEvent.coordinate)}
                        />
                    )}
                </MapView>

                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Ionicons name="close" size={24} color="black" />
                    </TouchableOpacity>
                </View>

                <View style={styles.footer}>
                    <TouchableOpacity
                        style={[styles.confirmButton, { backgroundColor: colors.tint }]}
                        onPress={handleConfirm}
                        disabled={loading || !marker}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.confirmButtonText}>Confirm Location</Text>
                        )}
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        ...StyleSheet.absoluteFillObject,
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
    footer: {
        position: 'absolute',
        bottom: 40,
        left: 20,
        right: 20,
    },
    confirmButton: {
        padding: 16,
        borderRadius: 8,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    confirmButtonText: {
        color: 'black',
        fontSize: 16,
        fontWeight: 'bold',
    }
});

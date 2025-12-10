import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Modal, Text, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import MapView, { UrlTile, Region } from 'react-native-maps';
import { MapPin, X } from 'lucide-react-native';
import * as Location from 'expo-location';
import Svg, { Path, G } from 'react-native-svg';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface PinCenterMapModalProps {
    visible: boolean;
    onClose: () => void;
    onSelectAddress: (address: string, lat: number, lon: number) => void;
    initialRegion?: Region;
}

const DEFAULT_REGION = {
    latitude: 51.505,
    longitude: -0.09,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
};

const CustomPinIcon = ({ size = 48, color = "#ea580c" }) => (
    <Svg width={size} height={size} viewBox="0 0 256 256">
        <G>
            <Path
                fill={color}
                d="M179.6,61.6c0-28.5-23.1-51.6-51.6-51.6c-28.5,0-51.6,23.1-51.6,51.6c0,26,19.3,47.3,44.2,50.9V246h14.8V112.5C160.3,108.9,179.6,87.6,179.6,61.6z"
            />
        </G>
    </Svg>
);

export function PinCenterMapModal({ visible, onClose, onSelectAddress, initialRegion }: PinCenterMapModalProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];
    const insets = useSafeAreaInsets();

    const [region, setRegion] = useState<Region>(initialRegion || DEFAULT_REGION);
    const [address, setAddress] = useState<string>('Moving map...');
    const [loading, setLoading] = useState(false);
    const [initialLocationLoaded, setInitialLocationLoaded] = useState(false);
    const debounceTimer = useRef<NodeJS.Timeout | null>(null);
    const mapRef = useRef<MapView>(null);

    useEffect(() => {
        if (visible && !initialRegion) {
            (async () => {
                try {
                    setLoading(true);
                    let { status } = await Location.requestForegroundPermissionsAsync();
                    if (status !== 'granted') {
                        setAddress('Permission to access location was denied');
                        setInitialLocationLoaded(true);
                        return;
                    }

                    let location = await Location.getCurrentPositionAsync({});
                    const newRegion = {
                        latitude: location.coords.latitude,
                        longitude: location.coords.longitude,
                        latitudeDelta: 0.005,
                        longitudeDelta: 0.005,
                    };

                    setRegion(newRegion);
                    mapRef.current?.animateToRegion(newRegion, 1000);

                    // Fetch address for initial location
                    fetchAddress(newRegion.latitude, newRegion.longitude);
                } catch (error) {
                    console.error("Error getting location", error);
                } finally {
                    setLoading(false);
                    setInitialLocationLoaded(true);
                }
            })();
        } else {
            setInitialLocationLoaded(true);
        }
    }, [visible, initialRegion]);

    // Function to fetch address from coordinates (Nominatim)
    const fetchAddress = async (lat: number, lon: number) => {
        try {
            setLoading(true);
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
                {
                    headers: {
                        'User-Agent': 'MedusaExpoApp/1.0', // Important for Nominatim
                    },
                }
            );
            const data = await response.json();
            if (data && data.display_name) {
                setAddress(data.display_name);
            } else {
                setAddress('Address not found');
            }
        } catch (error) {
            console.error('Error fetching address:', error);
            setAddress('Error fetching address');
        } finally {
            setLoading(false);
        }
    };

    const onRegionChangeComplete = (newRegion: Region) => {
        setRegion(newRegion);
        setAddress('Locating...');

        // Clear previous timer
        if (debounceTimer.current) {
            clearTimeout(debounceTimer.current);
        }

        // Set new timer (800ms debounce)
        debounceTimer.current = setTimeout(() => {
            fetchAddress(newRegion.latitude, newRegion.longitude);
        }, 800);
    };

    const handleConfirm = () => {
        onSelectAddress(address, region.latitude, region.longitude);
        onClose();
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={false}>
            <View style={styles.container}>
                {(!initialLocationLoaded && !initialRegion) && (
                    <View style={styles.loadingOverlay}>
                        <ActivityIndicator size="large" color={colors.tint} />
                        <Text style={{ marginTop: 10, color: colors.text }}>Finding your location...</Text>
                    </View>
                )}

                <MapView
                    ref={mapRef}
                    style={styles.map}
                    initialRegion={initialRegion || DEFAULT_REGION}
                    onRegionChangeComplete={onRegionChangeComplete}
                    rotateEnabled={false}
                    pitchEnabled={false}
                >
                    <UrlTile
                        urlTemplate="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        maximumZ={19}
                        flipY={false}
                    />
                </MapView>

                {/* Fixed Center Pin */}
                <View style={styles.centerPinContainer} pointerEvents="none">
                    <CustomPinIcon size={48} color={colors.tint} />
                    {/* Shift pin up so the bottom tip is at the center */}
                    <View style={{ height: 48 }} />
                </View>

                {/* Close Button */}
                <TouchableOpacity
                    style={[styles.closeButton, { top: insets.top + 10, backgroundColor: colors.background }]}
                    onPress={onClose}
                >
                    <X size={24} color={colors.text} />
                </TouchableOpacity>

                {/* Bottom Sheet */}
                <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 20, backgroundColor: colors.background }]}>
                    <View style={styles.addressContainer}>
                        <Text style={[styles.label, { color: colors.icon }]}>Selected Location</Text>
                        <View style={styles.addressRow}>
                            {loading ? (
                                <ActivityIndicator size="small" color={colors.tint} style={{ marginRight: 10 }} />
                            ) : (
                                <MapPin size={20} color={colors.tint} style={{ marginRight: 10 }} />
                            )}
                            <Text style={[styles.addressText, { color: colors.text }]} numberOfLines={2}>
                                {address}
                            </Text>
                        </View>
                    </View>

                    <TouchableOpacity
                        style={[styles.confirmButton, { backgroundColor: colors.tint }]}
                        onPress={handleConfirm}
                        disabled={loading}
                    >
                        <Text style={styles.confirmButtonText}>Confirm Location</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        flex: 1,
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
    },
    centerPinContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 10,
    },
    closeButton: {
        position: 'absolute',
        right: 20,
        padding: 10,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 4,
        zIndex: 20,
    },
    bottomSheet: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 10,
    },
    addressContainer: {
        marginBottom: 20,
    },
    label: {
        fontSize: 12,
        fontWeight: '600',
        marginBottom: 8,
        textTransform: 'uppercase',
    },
    addressRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    addressText: {
        fontSize: 16,
        fontWeight: '500',
        flex: 1,

    },
    confirmButton: {
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    confirmButtonText: {
        color: 'black',
        fontSize: 16,
        fontWeight: '700',
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100,
        backgroundColor: 'rgba(255,255,255,0.8)',
    },
});

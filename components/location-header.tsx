import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MapPin, ChevronRight } from 'lucide-react-native';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface LocationHeaderProps {
    address: string;
    onPress: () => void;
}

export function LocationHeader({ address, onPress }: LocationHeaderProps) {
    const colorScheme = useColorScheme();
    const colors = Colors[colorScheme ?? 'light'];

    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={onPress}
            style={[styles.container, { backgroundColor: colors.imagePlaceholder }]}
        >
            <View style={styles.leftContent}>
                <Text style={[styles.addressText, { color: colors.text }]} numberOfLines={1}>
                    {address}
                </Text>
            </View>
            <ChevronRight size={20} color={colors.icon} />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 12,
        marginHorizontal: 16,
        marginTop: 8,
        marginBottom: 8,
        borderRadius: 8,
    },
    leftContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 8,
    },
    addressText: {
        marginLeft: 8,
        fontSize: 14,
        fontWeight: '500',
        flex: 1,
    },
});

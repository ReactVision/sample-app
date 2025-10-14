import {
    StyleSheet,
    Text,
    View,
    ScrollView,
    Pressable,
    Dimensions,
    ActivityIndicator,
} from "react-native";
import React, { useEffect } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { isARSupportedOnDevice } from "@reactvision/react-viro";

const { width } = Dimensions.get("window");

const COLORS = {
    AR: "#4A90E2",
    VR: "#9B59B6",
};

interface DemoCard {
    id: string;
    title: string;
    description: string;
    badge: "AR" | "VR";
    screen: string;
    available?: boolean;
}

const arDemoData: DemoCard[] = [
    {
        id: "1",
        title: "AR Sample",
        description: "Objects, text and animation on ARKit planes",
        badge: "AR",
        screen: "ARSample",
        available: true,
    },
    {
        id: "2",
        title: "AR Car Marker",
        description: "Place and customize a car model in AR",
        badge: "AR",
        screen: "ARCarMarker",
        available: true,
    },
    {
        id: "3",
        title: "AR Car Driving",
        description: "Drive cars around in augmented reality",
        badge: "AR",
        screen: "ARDrivingCar",
        available: true,
    },
    {
        id: "4",
        title: "AR Poster Demo",
        description: "Black Panther jumps out of poster",
        badge: "AR",
        screen: "ARPoster",
    },
    {
        id: "5",
        title: "AR Image Tracking",
        description: "Track business cards continuously",
        badge: "AR",
        screen: "ARImageTracking",
    },
];

const vrDemoData: DemoCard[] = [
    {
        id: "6",
        title: "360° Photo Tour",
        description: "Interactive 360 photo experience",
        badge: "VR",
        screen: "VR360PhotoTour",
    },
    {
        id: "7",
        title: "Human Body 3D",
        description: "Orbit around 3D heart model",
        badge: "VR",
        screen: "VRHumanBody",
    },
    {
        id: "8",
        title: "VR Media Player",
        description: "Play 2D and 360° videos",
        badge: "VR",
        screen: "VRMediaPlayer",
    },
    {
        id: "9",
        title: "Product Showcase",
        description: "Interactive shopping for TVs",
        badge: "VR",
        screen: "VRProductShowcase",
    },
];

const Home = () => {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const [isCheckingARSupport, setIsCheckingARSupport] = React.useState(true);
    const [isARSupported, setIsARSupported] = React.useState(false);

    const checkARSupport = async () => {
        const result = await isARSupportedOnDevice();
        setIsARSupported(result.isARSupported);
        setIsCheckingARSupport(false);
    };

    useEffect(() => {
        checkARSupport();
    }, []);

    const renderCard = (item: DemoCard) => {
        const badgeColor = item.badge === "AR" ? "#3A7BC8" : "#7D3C92";
        const isARCard = item.badge === "AR";
        const isDisabled = (isARCard && !isARSupported) || !item.available;

        return (
            <Pressable
                key={item.id}
                style={({ pressed }) => [
                    styles.card,
                    { backgroundColor: COLORS[item.badge] },
                    isDisabled && styles.cardDisabled,
                    pressed && !isDisabled && { opacity: 0.98 },
                ]}
                onPress={() => {
                    if (!isDisabled) {
                        navigation.navigate(item.screen as never);
                    }
                }}
                disabled={isDisabled}
            >
                <View
                    style={[styles.badge, { backgroundColor: badgeColor }]}
                ></View>
                <Text style={styles.badgeText}>{item.badge}</Text>
                <View style={styles.cardContent}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardDescription}>
                        {item.description}
                    </Text>
                </View>
            </Pressable>
        );
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
            <Text style={styles.headerTitle}>React Viro</Text>
            <Text style={styles.headerSubtitle}>
                Explore immersive experiences
            </Text>

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.listContainer}
            >
                {/* AR Support Status Banner */}
                <View
                    style={[
                        styles.statusBanner,
                        isCheckingARSupport && styles.loadingBanner,
                        !isCheckingARSupport &&
                            isARSupported &&
                            styles.supportedBanner,
                        !isCheckingARSupport &&
                            !isARSupported &&
                            styles.notSupportedBanner,
                    ]}
                >
                    {isCheckingARSupport ? (
                        <>
                            <ActivityIndicator size="small" color="#4A90E2" />
                            <Text style={styles.loadingText}>
                                Checking AR support...
                            </Text>
                        </>
                    ) : isARSupported ? (
                        <Text style={styles.supportedText}>
                            ✓ AR is supported on your device
                        </Text>
                    ) : (
                        <Text style={styles.notSupportedText}>
                            ⚠️ AR is not supported on your device
                        </Text>
                    )}
                </View>

                <Text style={styles.sectionTitle}>Augmented Reality</Text>
                <View style={styles.cardsGrid}>
                    {arDemoData.map(renderCard)}
                </View>

                <Text style={styles.sectionTitle}>Virtual Reality</Text>
                <View style={styles.cardsGrid}>
                    {vrDemoData.map(renderCard)}
                </View>
            </ScrollView>
        </View>
    );
};

export default Home;

const styles = StyleSheet.create({
    containerMain: {
        flex: 1,
    },
    container: {
        flex: 1,
        backgroundColor: "#f8f9fa",
    },
    headerTitle: {
        fontSize: 30,
        fontWeight: "bold",
        color: "#2c3e50",
        textAlign: "left",
        marginBottom: 4,
        paddingHorizontal: 16,
    },
    headerSubtitle: {
        fontSize: 16,
        color: "#7f8c8d",
        textAlign: "left",
        marginBottom: 16,
        paddingHorizontal: 16,
    },
    listContainer: {
        paddingBottom: 20,
        overflow: "visible",
    },
    cardsGrid: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        marginBottom: 8,
        paddingHorizontal: 16,
    },
    card: {
        width: (width - 16 * 3) / 2,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        minHeight: 140,
        boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.2)",
        overflow: "hidden",
        position: "relative",
        justifyContent: "center",
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#2c3e50",
        marginTop: 8,
        marginBottom: 16,
        paddingLeft: 16,
    },
    cardContent: {
        flex: 1,
        justifyContent: "center",
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#ffffff",
        marginBottom: 12,
    },
    badge: {
        position: "absolute",
        top: 0,
        right: 0,
        width: 50,
        height: 50,
        borderBottomLeftRadius: 50,
        justifyContent: "center",
        alignItems: "center",
        paddingTop: 4,
        paddingRight: 4,
    },
    badgeText: {
        position: "absolute",
        top: 12,
        right: 12,
        fontSize: 11,
        fontWeight: "600",
        color: "#ffffff",
    },
    cardDescription: {
        fontSize: 12,
        color: "#ffffff",
        lineHeight: 18,
        minHeight: 36,
        flexWrap: "wrap",
        opacity: 0.95,
    },
    cardDisabled: {
        opacity: 0.4,
        backgroundColor: "#bdc3c7",
    },
    statusBanner: {
        borderRadius: 8,
        padding: 16,
        marginHorizontal: 16,
        marginBottom: 16,
        boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.2)",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
    },
    notSupportedBanner: {
        backgroundColor: "#ffe5e5",
    },
    notSupportedText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#c0392b",
        textAlign: "center",
    },
    loadingBanner: {
        backgroundColor: "#e3f2fd",
    },
    loadingText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#1976d2",
        textAlign: "center",
    },
    supportedBanner: {
        backgroundColor: "#e8f5e9",
    },
    supportedText: {
        fontSize: 15,
        fontWeight: "600",
        color: "#2e7d32",
        textAlign: "center",
    },
});

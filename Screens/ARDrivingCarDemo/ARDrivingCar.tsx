import React, { useState, useRef } from "react";
import {
    Text,
    View,
    StyleSheet,
    TouchableOpacity,
    Animated,
    Easing,
    Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ViroARSceneNavigator } from "@reactvision/react-viro";

import ARDrivingCarScene from "./ARDrivingCarScene";
import { Joystick, JoystickEvent } from "./Joystick";

const ARDrivingCar: React.FC = () => {
    const insets = useSafeAreaInsets();

    const [showInstructions, setShowInstructions] = useState(true);
    const [isReady, setIsReady] = useState(false);
    const [isOverPlane, setIsOverPlane] = useState(false);
    const [joystickAngle, setJoystickAngle] = useState(0);
    const [joystickForce, setJoystickForce] = useState(0);
    const [leftRightRatio, setLeftRightRatio] = useState(0);
    const [shouldResetCar, setShouldResetCar] = useState(false);

    const instructionOpacity = useRef(new Animated.Value(1)).current;
    const carControlsOpacity = useRef(new Animated.Value(0)).current;

    const handleJoystickMove = (event: JoystickEvent) => {
        const { angle, force } = event;

        // Pass joystick values to the scene
        setJoystickAngle(angle.degree);
        setJoystickForce(force);

        // Calculate left/right ratio for steering
        // 0° = right, 90° = down, 180° = left, 270° = up
        const rad = (angle.degree * Math.PI) / 180;
        const x = Math.cos(rad);

        // Only set steering ratio if there's meaningful force
        if (force > 0.2) {
            setLeftRightRatio(Math.abs(x) * force);
        } else {
            setLeftRightRatio(0);
        }
    };

    const handleJoystickStop = () => {
        setJoystickAngle(0);
        setJoystickForce(0);
        setLeftRightRatio(0);
    };

    const handleReady = () => {
        if (!isOverPlane) {
            return;
        }

        Animated.timing(instructionOpacity, {
            toValue: 0,
            duration: 1000,
            easing: Easing.linear,
            useNativeDriver: true,
        }).start(() => {
            setShowInstructions(false);
            setIsReady(true);
        });

        setTimeout(() => {
            Animated.timing(carControlsOpacity, {
                toValue: 1,
                duration: 500,
                easing: Easing.linear,
                useNativeDriver: true,
            }).start();
        }, 1000);
    };

    const handleResetCar = () => {
        setShouldResetCar(true);
        setTimeout(() => {
            setShouldResetCar(false);
        }, 1000);
    };

    const handleSetIsOverPlane = (overPlane: boolean) => {
        if (isOverPlane !== overPlane) {
            setIsOverPlane(overPlane);
        }
    };

    const renderReadyUI = () => {
        if (!showInstructions) {
            return null;
        }

        const text = isOverPlane ? " " : "Finding the floor...";

        const readyButton = {
            height: 60,
            width: 130,
            marginTop: 10,
            backgroundColor: "#292930B3",
            borderRadius: 10,
            borderWidth: 2,
            borderColor: "#1b1b1b",
            justifyContent: "center" as const,
            alignItems: "center" as const,
            opacity: isOverPlane ? 1 : 0.5,
        };

        return (
            <Animated.View
                style={{
                    position: "absolute",
                    width: "100%",
                    height: "100%",
                    opacity: instructionOpacity,
                }}
            >
                <View style={styles.readyContainer}>
                    <Text style={styles.instructionText}>{text}</Text>
                    <TouchableOpacity
                        style={readyButton}
                        onPress={handleReady}
                        disabled={!isOverPlane}
                        activeOpacity={0.6}
                    >
                        <Text style={styles.instructionText}>Place</Text>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        );
    };

    const renderInstructions = () => {
        if (!showInstructions) {
            return null;
        }

        const instructions = "Scan the ground and tap Place to begin.";

        return (
            <Animated.View
                style={[
                    styles.instructionContainer,
                    {
                        paddingTop: insets.top + 5,
                        opacity: instructionOpacity,
                    },
                ]}
            >
                <Text style={styles.instructionText}>{instructions}</Text>
            </Animated.View>
        );
    };

    const viroAppProps = {
        joystickAngle: joystickAngle,
        joystickForce: joystickForce,
        leftRightRatio: leftRightRatio,
        shouldResetCar: shouldResetCar,
        isReady: isReady,
        setIsOverPlane: handleSetIsOverPlane,
    };

    return (
        <>
            <ViroARSceneNavigator
                initialScene={{
                    scene: ARDrivingCarScene,
                }}
                viroAppProps={viroAppProps}
            />

            {/* Car Controls */}
            <Animated.View
                style={{
                    position: "absolute",
                    width: "100%",
                    height: "100%",
                    opacity: carControlsOpacity,
                }}
            >
                {/* Reset Button */}
                <TouchableOpacity
                    style={[styles.resetButton, { top: 24 + insets.top }]}
                    onPress={handleResetCar}
                    activeOpacity={0.6}
                >
                    <Image
                        style={styles.resetImage}
                        source={require("./res/icon_refresh.png")}
                    />
                </TouchableOpacity>

                {/* Joystick */}
                <View style={styles.joystickContainer}>
                    <Joystick
                        onMove={handleJoystickMove}
                        onStop={handleJoystickStop}
                        color="#0057b9"
                        radius={60}
                    />
                </View>
            </Animated.View>

            {renderReadyUI()}
            {renderInstructions()}
        </>
    );
};

const styles = StyleSheet.create({
    instructionText: {
        color: "white",
        fontSize: 18,
        textAlign: "center",
    },
    instructionContainer: {
        position: "absolute",
        backgroundColor: "#000000B3",
        flexDirection: "column",
        width: "100%",
        height: 100,
        justifyContent: "center",
        top: 0,
        left: 0,
    },
    readyContainer: {
        position: "absolute",
        height: 170,
        width: "100%",
        bottom: 0,
        left: 0,
        justifyContent: "center",
        alignItems: "center",
    },
    joystickContainer: {
        position: "absolute",
        bottom: 30,
        left: 30,
    },
    resetButton: {
        position: "absolute",
        width: 30,
        height: 30,
        right: 15,
    },
    resetImage: {
        width: 30,
        height: 30,
        resizeMode: "contain",
    },
});

export default ARDrivingCar;

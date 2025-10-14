import React, { useState, useEffect, useRef, useCallback } from "react";
import {
    ViroARScene,
    Viro3DObject,
    ViroAmbientLight,
    ViroMaterials,
    ViroNode,
    ViroLightingEnvironment,
    ViroImage,
    ViroSound,
    ViroQuad,
} from "@reactvision/react-viro";
import { Asset } from "expo-asset";

const carScale = 0.1;
const maxSpeed = 0.25 * carScale;
const drivingAcceleration = 0.2 * carScale;
const reverseAcceleration = 0.3 * carScale;
const friction = -0.4 * carScale;
const intervalTime = 16;
const distanceToFullTurn = 0.4 * carScale;
const wheelCircumference = 1 * carScale;
const maxLeanRotation = 10;

interface ViroAppProps {
    joystickAngle: number;
    joystickForce: number;
    leftRightRatio: number;
    shouldResetCar: boolean;
    isReady: boolean;
    setIsOverPlane: (isOver: boolean) => void;
}

interface SceneNavigator {
    viroAppProps: ViroAppProps;
}

interface ARDrivingCarSceneProps {
    sceneNavigator?: SceneNavigator;
    arSceneNavigator?: SceneNavigator;
}

interface TransformResult {
    rotation: number[];
    position: number[];
}

interface CameraOrientation {
    position: number[];
    forward: number[];
}

interface HitTestResult {
    type: string;
    transform: {
        position: number[];
    };
}

interface ARHitTestResults {
    hitTestResults: HitTestResult[];
    cameraOrientation: CameraOrientation;
}

function ARDrivingCarScene(props?: ARDrivingCarSceneProps) {
    const navigator = props?.sceneNavigator || props?.arSceneNavigator;

    const [isReady, setIsReady] = useState(false);
    const [foundPlane, setFoundPlane] = useState(false);
    const [planeReticleLocation, setPlaneReticleLocation] = useState<
        [number, number, number]
    >([0, 0, 0]);
    const [lastFoundPlaneLocation, setLastFoundPlaneLocation] = useState<
        [number, number, number]
    >([0, 0, 0]);
    const [modelWorldRotation, setModelWorldRotation] = useState<
        [number, number, number]
    >([0, 0, 0]);
    const [shouldBillboard, setShouldBillboard] = useState(true);
    const [assetsLoaded, setAssetsLoaded] = useState(false);
    const [volumeLevel] = useState(0.3);

    // Refs for nodes
    const sceneRef = useRef<any>(null);
    const carRef = useRef<any>(null);
    const carRotationNodeRef = useRef<any>(null);
    const frontLeftWheelContainerRef = useRef<any>(null);
    const frontRightWheelContainerRef = useRef<any>(null);
    const frontLeftWheelRef = useRef<any>(null);
    const frontRightWheelRef = useRef<any>(null);
    const rearLeftWheelRef = useRef<any>(null);
    const rearRightWheelRef = useRef<any>(null);

    // Physics state refs
    const currentAcceleration = useRef(0);
    const currentVelocity = useRef(0);
    const currentPosition = useRef([0, 0, 0]);
    const currentDirection = useRef([0, 0, -1]);
    const currentRotation = useRef(0);
    const currentLeanRotation = useRef(0);
    const wheelTurnRotation = useRef(0);
    const wheelDrivingRotation = useRef(0);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const shouldResetCarValue = useRef(false);

    useEffect(() => {
        const loadAssets = async () => {
            try {
                // Load all assets
                const assets = await Asset.loadAsync([
                    require("./res/car_shadow.png"),
                ]);

                const [carShadow] = assets;

                // Initialize materials
                ViroMaterials.createMaterials({
                    dropShadow: {
                        diffuseTexture: {
                            uri: carShadow.localUri || carShadow.uri,
                        },
                        lightingModel: "Constant",
                        blendMode: "Subtract",
                    },
                });

                setAssetsLoaded(true);
            } catch (error) {
                console.error("Error loading assets:", error);
            }
        };

        loadAssets();

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (navigator && navigator.viroAppProps.isReady && !isReady) {
            setIsReady(true);
            setTimeout(() => {
                setInitialCarDirection();
            }, 400);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [navigator?.viroAppProps.isReady, isReady]);

    useEffect(() => {
        if (!navigator) return;
        const resetValue = navigator.viroAppProps.shouldResetCar;
        if (resetValue && shouldResetCarValue.current !== resetValue) {
            setTimeout(() => {
                resetCar();
            }, 50);
        }
        shouldResetCarValue.current = resetValue;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [navigator?.viroAppProps.shouldResetCar]);

    const setInitialCarDirection = useCallback(() => {
        if (carRef.current) {
            carRef.current
                .getTransformAsync()
                .then((retDict: TransformResult) => {
                    const rotation = retDict.rotation;
                    const absX = Math.abs(rotation[0]);
                    const absZ = Math.abs(rotation[2]);

                    let yRotation = rotation[1];

                    if (absX !== 0 && absZ !== 0) {
                        yRotation = 180 - yRotation;
                    }

                    setModelWorldRotation([0, yRotation, 0]);
                    setShouldBillboard(false);

                    timerRef.current = setInterval(() => {
                        computeNewLocation();
                    }, intervalTime);
                });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const computeAcceleration = () => {
        if (!navigator) return;
        const joystickForce = navigator.viroAppProps.joystickForce;
        const joystickAngle = navigator.viroAppProps.joystickAngle;

        // Convert joystick angle to determine forward/backward
        // 0° = right, 90° = down, 180° = left, 270° = up
        // We care about the Y component (sin) for forward/backward movement
        const rad = (joystickAngle * Math.PI) / 180;
        const y = Math.sin(rad);

        // Threshold for detecting intentional movement
        const threshold = 0.2;

        if (joystickForce > threshold && Math.abs(y) > threshold) {
            if (y > 0) {
                // Moving down (forward in screen space, but backward for the car)
                if (currentVelocity.current < 0) {
                    currentAcceleration.current = reverseAcceleration;
                } else {
                    currentAcceleration.current = drivingAcceleration;
                }
            } else {
                // Moving up (backward in screen space, but reverse for the car)
                if (currentVelocity.current > 0) {
                    currentAcceleration.current = -reverseAcceleration;
                } else {
                    currentAcceleration.current = -drivingAcceleration;
                }
            }
        } else {
            // Apply friction when not moving
            if (
                currentAcceleration.current === drivingAcceleration ||
                currentAcceleration.current === friction
            ) {
                currentAcceleration.current = friction;
            } else {
                currentAcceleration.current = -friction;
            }
        }
    };

    const computeNewLocation = () => {
        if (!navigator) return;
        const joystickForce = navigator.viroAppProps.joystickForce;
        const joystickAngle = navigator.viroAppProps.joystickAngle;

        const computedVelocity =
            currentVelocity.current +
            currentAcceleration.current * (intervalTime / 1000);

        if (currentAcceleration.current === friction) {
            currentVelocity.current = Math.max(computedVelocity, 0);
        } else if (currentAcceleration.current === -friction) {
            currentVelocity.current = Math.min(computedVelocity, 0);
        } else {
            currentVelocity.current = Math.max(
                Math.min(computedVelocity, maxSpeed),
                -maxSpeed
            );
        }

        computeAcceleration();

        let desiredLeanRotation = 0;
        if (!navigator) return;
        const turnRatio = navigator.viroAppProps.leftRightRatio;

        // Check if joystick has meaningful force and is being pushed left or right
        // X component (cos) determines left/right
        const rad = (joystickAngle * Math.PI) / 180;
        const x = Math.cos(rad);
        const threshold = 0.2;

        if (joystickForce > threshold && Math.abs(x) > threshold) {
            let additionalRotation = 0;
            if (x < 0) {
                // Left (cos is negative on the left side)
                additionalRotation =
                    -(
                        (currentVelocity.current * (intervalTime / 1000)) /
                        distanceToFullTurn
                    ) *
                    turnRatio *
                    2 *
                    Math.PI;
                wheelTurnRotation.current = turnRatio * 60;
                desiredLeanRotation =
                    -maxLeanRotation *
                    Math.abs(currentVelocity.current / maxSpeed);
            } else if (x > 0) {
                // Right (cos is positive on the right side)
                additionalRotation =
                    ((currentVelocity.current * (intervalTime / 1000)) /
                        distanceToFullTurn) *
                    turnRatio *
                    2 *
                    Math.PI;
                wheelTurnRotation.current = turnRatio * -60;
                desiredLeanRotation =
                    maxLeanRotation *
                    Math.abs(currentVelocity.current / maxSpeed);
            }

            currentDirection.current = [
                Math.cos(additionalRotation) * currentDirection.current[0] -
                    Math.sin(additionalRotation) * currentDirection.current[2],
                0,
                Math.sin(additionalRotation) * currentDirection.current[0] +
                    Math.cos(additionalRotation) * currentDirection.current[2],
            ];

            currentRotation.current -= additionalRotation;
        } else {
            wheelTurnRotation.current = 0;
        }

        if (currentLeanRotation.current !== desiredLeanRotation) {
            if (currentLeanRotation.current > desiredLeanRotation) {
                currentLeanRotation.current -= 0.5;
            } else {
                currentLeanRotation.current += 0.5;
            }
        }

        if (frontRightWheelContainerRef.current) {
            frontRightWheelContainerRef.current.setNativeProps({
                rotation: [0, wheelTurnRotation.current, 0],
            });
        }
        if (frontLeftWheelContainerRef.current) {
            frontLeftWheelContainerRef.current.setNativeProps({
                rotation: [0, wheelTurnRotation.current, 0],
            });
        }

        if (currentVelocity.current !== 0) {
            const distanceX =
                currentDirection.current[0] * currentVelocity.current;
            const distanceY =
                currentDirection.current[1] * currentVelocity.current;
            const distanceZ =
                currentDirection.current[2] * currentVelocity.current;

            currentPosition.current = [
                currentPosition.current[0] + distanceX,
                currentPosition.current[1] + distanceY,
                currentPosition.current[2] + distanceZ,
            ];

            const totalDistance = Math.sqrt(
                distanceX * distanceX +
                    distanceY * distanceY +
                    distanceZ * distanceZ
            );

            let additionalDriveRotation =
                (-totalDistance / wheelCircumference) * 360;
            if (currentVelocity.current < 0) {
                additionalDriveRotation = -additionalDriveRotation;
            }
            wheelDrivingRotation.current =
                (wheelDrivingRotation.current + additionalDriveRotation) % 360;

            if (carRef.current) {
                carRef.current.setNativeProps({
                    position: currentPosition.current,
                    rotation: [0, (currentRotation.current * 180) / Math.PI, 0],
                });
            }

            if (carRotationNodeRef.current) {
                carRotationNodeRef.current.setNativeProps({
                    rotation: [0, 0, currentLeanRotation.current],
                });
            }

            if (frontRightWheelRef.current) {
                frontRightWheelRef.current.setNativeProps({
                    rotation: [wheelDrivingRotation.current, 0, 0],
                });
            }
            if (frontLeftWheelRef.current) {
                frontLeftWheelRef.current.setNativeProps({
                    rotation: [wheelDrivingRotation.current, 0, 0],
                });
            }
            if (rearRightWheelRef.current) {
                rearRightWheelRef.current.setNativeProps({
                    rotation: [wheelDrivingRotation.current, 0, 0],
                });
            }
            if (rearLeftWheelRef.current) {
                rearLeftWheelRef.current.setNativeProps({
                    rotation: [wheelDrivingRotation.current, 0, 0],
                });
            }
        }
    };

    const resetCar = useCallback(() => {
        if (sceneRef.current) {
            sceneRef.current
                .getCameraOrientationAsync()
                .then((orientation: CameraOrientation) => {
                    const position = orientation.position;
                    const forward = orientation.forward;
                    const xzMagnitude = Math.sqrt(
                        forward[0] * forward[0] + forward[2] * forward[2]
                    );

                    const distanceFromUser = 1;
                    const newPosition: [number, number, number] = [
                        position[0] +
                            (forward[0] / xzMagnitude) * distanceFromUser,
                        lastFoundPlaneLocation[1],
                        position[2] +
                            (forward[2] / xzMagnitude) * distanceFromUser,
                    ];

                    resetCarValues();
                    setLastFoundPlaneLocation(newPosition);
                });
        }
    }, [lastFoundPlaneLocation]);

    const resetCarValues = () => {
        currentAcceleration.current = 0;
        currentVelocity.current = 0;
        currentPosition.current = [0, 0, 0];
        currentDirection.current = [0, 0, -1];
        currentRotation.current = 0;

        if (carRef.current) {
            carRef.current.setNativeProps({
                position: currentPosition.current,
                rotation: [0, 0, 0],
            });
        }
    };

    const onCameraARHitTest = (results: ARHitTestResults) => {
        if (!navigator) return;
        if (results.hitTestResults.length > 0) {
            for (let i = 0; i < results.hitTestResults.length; i++) {
                const result = results.hitTestResults[i];
                if (result.type === "ExistingPlaneUsingExtent") {
                    const pos = result.transform.position as [
                        number,
                        number,
                        number
                    ];
                    setPlaneReticleLocation(pos);
                    setFoundPlane(true);
                    setLastFoundPlaneLocation(pos);
                    navigator.viroAppProps.setIsOverPlane(true);
                    return;
                }
            }
        }

        const newPosition: [number, number, number] = [
            results.cameraOrientation.position[0] +
                results.cameraOrientation.forward[0] * 1.5,
            results.cameraOrientation.position[1] +
                results.cameraOrientation.forward[1] * 1.5,
            results.cameraOrientation.position[2] +
                results.cameraOrientation.forward[2] * 1.5,
        ];

        setPlaneReticleLocation(newPosition);
        setFoundPlane(false);
        navigator.viroAppProps.setIsOverPlane(false);
    };

    const renderCarModel = () => {
        const position: [number, number, number] = isReady
            ? lastFoundPlaneLocation
            : [0, 20, 0];
        const transformBehaviors = shouldBillboard ? ["billboardY"] : [];

        return (
            <ViroNode
                position={position}
                rotation={modelWorldRotation}
                transformBehaviors={transformBehaviors}
            >
                <ViroNode ref={carRef} scale={[carScale, carScale, carScale]}>
                    <ViroAmbientLight color="#f5f8e0" intensity={200} />

                    <ViroQuad
                        width={5.691}
                        height={5.691}
                        materials={["dropShadow"]}
                        rotation={[-90, 0, 0]}
                    />

                    <Viro3DObject
                        ref={carRotationNodeRef}
                        position={[0, 0, 0]}
                        source={require("./res/car_body.vrx")}
                        type="VRX"
                        resources={[
                            require("./res/bumblebee_Base_Color.png"),
                            require("./res/bumblebee_Metallic.jpg"),
                            require("./res/bumblebee_Roughness.jpg"),
                            require("./res/bumblebee_Normal_OpenGL.jpg"),
                        ]}
                    />

                    {/* Front left wheel */}
                    <ViroNode
                        ref={frontLeftWheelContainerRef}
                        position={[-0.61, 0.363, -1.336]}
                    >
                        <ViroNode ref={frontLeftWheelRef}>
                            <Viro3DObject
                                source={require("./res/car_wheels.vrx")}
                                type="VRX"
                                rotation={[0, 180, 0]}
                                resources={[
                                    require("./res/wheels_Base_Color.jpg"),
                                    require("./res/wheels_Metallic.jpg"),
                                    require("./res/wheels_Roughness.jpg"),
                                    require("./res/wheels_Normal_OpenGL.jpg"),
                                ]}
                            />
                        </ViroNode>
                    </ViroNode>

                    {/* Front right wheel */}
                    <ViroNode
                        ref={frontRightWheelContainerRef}
                        position={[0.61, 0.363, -1.336]}
                    >
                        <ViroNode ref={frontRightWheelRef}>
                            <Viro3DObject
                                source={require("./res/car_wheels.vrx")}
                                type="VRX"
                                resources={[
                                    require("./res/wheels_Base_Color.jpg"),
                                    require("./res/wheels_Metallic.jpg"),
                                    require("./res/wheels_Roughness.jpg"),
                                    require("./res/wheels_Normal_OpenGL.jpg"),
                                ]}
                            />
                        </ViroNode>
                    </ViroNode>

                    {/* Rear left wheel */}
                    <ViroNode position={[-0.61, 0.363, 1.355]}>
                        <ViroNode ref={rearLeftWheelRef}>
                            <Viro3DObject
                                source={require("./res/car_wheels.vrx")}
                                type="VRX"
                                rotation={[0, 180, 0]}
                                resources={[
                                    require("./res/wheels_Base_Color.jpg"),
                                    require("./res/wheels_Metallic.jpg"),
                                    require("./res/wheels_Roughness.jpg"),
                                    require("./res/wheels_Normal_OpenGL.jpg"),
                                ]}
                            />
                        </ViroNode>
                    </ViroNode>

                    {/* Rear right wheel */}
                    <ViroNode position={[0.61, 0.363, 1.355]}>
                        <ViroNode ref={rearRightWheelRef}>
                            <Viro3DObject
                                source={require("./res/car_wheels.vrx")}
                                type="VRX"
                                resources={[
                                    require("./res/wheels_Base_Color.jpg"),
                                    require("./res/wheels_Metallic.jpg"),
                                    require("./res/wheels_Roughness.jpg"),
                                    require("./res/wheels_Normal_OpenGL.jpg"),
                                ]}
                            />
                        </ViroNode>
                    </ViroNode>
                </ViroNode>
            </ViroNode>
        );
    };

    const onCameraARHitTestCallback = isReady ? undefined : onCameraARHitTest;
    const shouldPauseAccelSound =
        !isReady || !navigator || navigator.viroAppProps.joystickForce < 0.2;
    const shouldPauseIdleSound = !isReady || !shouldPauseAccelSound;

    if (!navigator || !assetsLoaded) {
        return <ViroARScene />;
    }

    return (
        <ViroARScene
            ref={sceneRef}
            onCameraARHitTest={onCameraARHitTestCallback}
        >
            <ViroLightingEnvironment
                source={require("./res/learner_park_1k.hdr")}
            />

            {/* Scanning plane indicator - only visible before car is not placed */}
            {!isReady && (
                <ViroNode
                    transformBehaviors={["billboardY"]}
                    position={planeReticleLocation}
                    scale={[0.5, 0.5, 0.5]}
                >
                    <ViroImage
                        rotation={[-90, 0, 0]}
                        visible={foundPlane}
                        source={require("./res/tracking_diffuse_2.png")}
                    />
                    <ViroImage
                        rotation={[-90, 0, 0]}
                        visible={!foundPlane}
                        source={require("./res/tracking_diffuse.png")}
                    />
                </ViroNode>
            )}

            {renderCarModel()}

            <ViroSound
                source={require("./res/car_drive.mp3")}
                paused={shouldPauseAccelSound}
                loop={true}
            />
            <ViroSound
                source={require("./res/car_idle.mp3")}
                paused={shouldPauseIdleSound}
                loop={true}
                volume={volumeLevel}
            />
        </ViroARScene>
    );
}

export default ARDrivingCarScene;

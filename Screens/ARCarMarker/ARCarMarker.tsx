import React, { useState, useEffect } from "react";
import { Asset } from "expo-asset";
import {
    ViroARScene,
    ViroMaterials,
    ViroNode,
    ViroAnimations,
    Viro3DObject,
    ViroLightingEnvironment,
    ViroARImageMarker,
    ViroARTrackingTargets,
    ViroSphere,
    ViroSpotLight,
    ViroQuad,
    ViroARSceneNavigator,
} from "@reactvision/react-viro";

// Define types for textures and animations
type TextureType = "white" | "blue" | "grey" | "red" | "yellow";
type AnimName = "scaleUp" | "scaleDown" | undefined;

const ARCarMarker = () => {
    return (
        <ViroARSceneNavigator
            initialScene={{
                scene: ARCarScene,
            }}
        />
    );
};

function ARCarScene() {
    const [texture, setTexture] = useState<TextureType>("white");
    const [playAnim, setPlayAnim] = useState(false);
    const [animateCar, setAnimateCar] = useState(false);
    const [animName, setAnimName] = useState<AnimName>(undefined);
    const [animatingColor, setAnimatingColor] = useState<TextureType | null>(
        null
    );
    const [assetsLoaded, setAssetsLoaded] = useState(false);
    const [carObjUri, setCarObjUri] = useState<string>("");
    const [carMtlUri, setCarMtlUri] = useState<string>("");

    useEffect(() => {
        const loadAssets = async () => {
            try {
                // Load the target image
                const targetAsset = await Asset.loadAsync([
                    require("./assets/target.png"),
                ]);

                // Register tracking target
                ViroARTrackingTargets.createTargets({
                    logo_target: {
                        source: {
                            uri: targetAsset[0].localUri || targetAsset[0].uri,
                        },
                        orientation: "Up",
                        physicalWidth: 0.167, // real world width in meters
                    },
                });

                // Load all assets
                const assets = await Asset.loadAsync([
                    require("./assets/model/object_car.mtl"),
                    require("./assets/model/object_car_model.obj"),
                    require("./assets/model/object_car_main_Metallic.png"),
                    require("./assets/model/object_car_main_Roughness.png"),
                    require("./assets/model/object_car_main_Base_Color.png"),
                    require("./assets/model/object_car_main_Base_Color_blue.png"),
                    require("./assets/model/object_car_main_Base_Color_grey.png"),
                    require("./assets/model/object_car_main_Base_Color_red.png"),
                    require("./assets/model/object_car_main_Base_Color_yellow.png"),
                ]);

                // Get loaded asset URIsf
                const [
                    carMtl,
                    carObj,
                    carMetallic,
                    carRoughness,
                    carBaseColor,
                    carBaseColorBlue,
                    carBaseColorGrey,
                    carBaseColorRed,
                    carBaseColorYellow,
                ] = assets;

                // Store car model URIs
                setCarObjUri(carObj.localUri || carObj.uri);
                setCarMtlUri(carMtl.localUri || carMtl.uri);

                // Initialize materials with loaded assets
                ViroMaterials.createMaterials({
                    white: {
                        lightingModel: "PBR",
                        diffuseTexture: {
                            uri: carBaseColor.localUri || carBaseColor.uri,
                        },
                        metalnessTexture: {
                            uri: carMetallic.localUri || carMetallic.uri,
                        },
                        roughnessTexture: {
                            uri: carRoughness.localUri || carRoughness.uri,
                        },
                    },
                    blue: {
                        lightingModel: "PBR",
                        diffuseTexture: {
                            uri:
                                carBaseColorBlue.localUri ||
                                carBaseColorBlue.uri,
                        },
                        metalnessTexture: {
                            uri: carMetallic.localUri || carMetallic.uri,
                        },
                        roughnessTexture: {
                            uri: carRoughness.localUri || carRoughness.uri,
                        },
                    },
                    grey: {
                        lightingModel: "PBR",
                        diffuseTexture: {
                            uri:
                                carBaseColorGrey.localUri ||
                                carBaseColorGrey.uri,
                        },
                        metalnessTexture: {
                            uri: carMetallic.localUri || carMetallic.uri,
                        },
                        roughnessTexture: {
                            uri: carRoughness.localUri || carRoughness.uri,
                        },
                    },
                    red: {
                        lightingModel: "PBR",
                        diffuseTexture: {
                            uri:
                                carBaseColorRed.localUri || carBaseColorRed.uri,
                        },
                        metalnessTexture: {
                            uri: carMetallic.localUri || carMetallic.uri,
                        },
                        roughnessTexture: {
                            uri: carRoughness.localUri || carRoughness.uri,
                        },
                    },
                    yellow: {
                        lightingModel: "PBR",
                        diffuseTexture: {
                            uri:
                                carBaseColorYellow.localUri ||
                                carBaseColorYellow.uri,
                        },
                        metalnessTexture: {
                            uri: carMetallic.localUri || carMetallic.uri,
                        },
                        roughnessTexture: {
                            uri: carRoughness.localUri || carRoughness.uri,
                        },
                    },
                    white_sphere: {
                        lightingModel: "PBR",
                        diffuseColor: "rgb(231,231,231)",
                    },
                    blue_sphere: {
                        lightingModel: "PBR",
                        diffuseColor: "rgb(19,42,143)",
                    },
                    grey_sphere: {
                        lightingModel: "PBR",
                        diffuseColor: "rgb(75,76,79)",
                    },
                    red_sphere: {
                        lightingModel: "PBR",
                        diffuseColor: "rgb(168,0,0)",
                    },
                    yellow_sphere: {
                        lightingModel: "PBR",
                        diffuseColor: "rgb(200,142,31)",
                    },
                });

                // Initialize animations
                ViroAnimations.registerAnimations({
                    scaleUp: {
                        properties: { scaleX: 1, scaleY: 1, scaleZ: 1 },
                        duration: 500,
                        easing: "Bounce",
                    },
                    scaleDown: {
                        properties: { scaleX: 0, scaleY: 0, scaleZ: 0 },
                        duration: 200,
                        easing: "EaseOut",
                    },
                    scaleCar: {
                        properties: {
                            scaleX: 0.09,
                            scaleY: 0.09,
                            scaleZ: 0.09,
                        },
                        duration: 500,
                        easing: "Bounce",
                    },
                    scaleSphereUp: {
                        properties: { scaleX: 0.8, scaleY: 0.8, scaleZ: 0.8 },
                        duration: 50,
                        easing: "EaseInEaseOut",
                    },
                    scaleSphereDown: {
                        properties: { scaleX: 1, scaleY: 1, scaleZ: 1 },
                        duration: 50,
                        easing: "EaseInEaseOut",
                    },
                    tapAnimationDown: {
                        properties: { scaleX: 0.8, scaleY: 0.8, scaleZ: 0.8 },
                        duration: 100,
                        easing: "EaseInEaseOut",
                    },
                    tapAnimationUp: {
                        properties: { scaleX: 1.0, scaleY: 1.0, scaleZ: 1.0 },
                        duration: 100,
                        easing: "EaseInEaseOut",
                    },
                    tapAnimation: [
                        // @ts-ignore because ViroAnimations typing is not accurate
                        ["tapAnimationDown", "tapAnimationUp"],
                    ],
                });

                setAssetsLoaded(true);
            } catch (error) {
                console.error("Error loading assets:", error);
            }
        };

        loadAssets();
    }, []);

    const handleAnchorFound = () => {
        setAnimateCar(true);
    };

    const toggleButtons = () => {
        setAnimName(animName === "scaleUp" ? "scaleDown" : "scaleUp");
        setPlayAnim(true);
    };

    const selectColor = (color: TextureType) => {
        setTexture(color);
        setAnimatingColor(color);
    };

    const selectWhite = () => selectColor("white");
    const selectBlue = () => selectColor("blue");
    const selectGrey = () => selectColor("grey");
    const selectRed = () => selectColor("red");
    const selectYellow = () => selectColor("yellow");

    const animateFinished = () => {
        setAnimatingColor(null);
    };

    // Don't render AR scene until assets are loaded
    if (!assetsLoaded) {
        // The ARSceneNavigator requires a Scene to be returned, so we provide a minimal one here.
        return (
            <ViroARScene>
                {/* You can customize a loading indicator as needed */}
            </ViroARScene>
        );
    }

    return (
        <ViroARScene>
            <ViroLightingEnvironment
                source={require("./assets/model/garage_1k.hdr")}
            />

            <ViroARImageMarker
                target={"logo_target"}
                onAnchorFound={handleAnchorFound}
            >
                <ViroNode
                    scale={[0, 0, 0]}
                    transformBehaviors={["billboardY"]}
                    animation={{
                        name: animName,
                        run: playAnim,
                    }}
                >
                    {/* Color selection spheres */}
                    <ViroSphere
                        materials={["white_sphere"]}
                        heightSegmentCount={20}
                        widthSegmentCount={20}
                        radius={0.03}
                        position={[-0.2, 0.25, 0]}
                        onClick={selectWhite}
                        animation={{
                            name: "tapAnimation",
                            run: animatingColor === "white",
                            onFinish: animateFinished,
                        }}
                        shadowCastingBitMask={0}
                    />

                    <ViroSphere
                        materials={["blue_sphere"]}
                        heightSegmentCount={20}
                        widthSegmentCount={20}
                        radius={0.03}
                        position={[-0.1, 0.25, 0]}
                        onClick={selectBlue}
                        animation={{
                            name: "tapAnimation",
                            run: animatingColor === "blue",
                            onFinish: animateFinished,
                        }}
                        shadowCastingBitMask={0}
                    />

                    <ViroSphere
                        materials={["grey_sphere"]}
                        heightSegmentCount={20}
                        widthSegmentCount={20}
                        radius={0.03}
                        position={[0, 0.25, 0]}
                        onClick={selectGrey}
                        animation={{
                            name: "tapAnimation",
                            run: animatingColor === "grey",
                            onFinish: animateFinished,
                        }}
                        shadowCastingBitMask={0}
                    />

                    <ViroSphere
                        materials={["red_sphere"]}
                        heightSegmentCount={20}
                        widthSegmentCount={20}
                        radius={0.03}
                        position={[0.1, 0.25, 0]}
                        onClick={selectRed}
                        animation={{
                            name: "tapAnimation",
                            run: animatingColor === "red",
                            onFinish: animateFinished,
                        }}
                        shadowCastingBitMask={0}
                    />

                    <ViroSphere
                        materials={["yellow_sphere"]}
                        heightSegmentCount={20}
                        widthSegmentCount={20}
                        radius={0.03}
                        position={[0.2, 0.25, 0]}
                        onClick={selectYellow}
                        animation={{
                            name: "tapAnimation",
                            run: animatingColor === "yellow",
                            onFinish: animateFinished,
                        }}
                        shadowCastingBitMask={0}
                    />
                </ViroNode>

                {/* 3D Car Model */}
                <Viro3DObject
                    scale={[0, 0, 0]}
                    source={{ uri: carObjUri }}
                    resources={[{ uri: carMtlUri }]}
                    type="OBJ"
                    materials={texture}
                    onClick={toggleButtons}
                    animation={{
                        name: "scaleCar",
                        run: animateCar,
                    }}
                />

                {/* Spotlight for shadows */}
                <ViroSpotLight
                    innerAngle={5}
                    outerAngle={25}
                    direction={[0, -1, 0]}
                    position={[0, 5, 1]}
                    color="#ffffff"
                    castsShadow={true}
                    shadowMapSize={2048}
                    shadowNearZ={2}
                    shadowFarZ={7}
                    shadowOpacity={0.7}
                />

                {/* Shadow receiving plane */}
                <ViroQuad
                    rotation={[-90, 0, 0]}
                    position={[0, -0.001, 0]}
                    width={2.5}
                    height={2.5}
                    arShadowReceiver={true}
                />
            </ViroARImageMarker>
        </ViroARScene>
    );
}

export default ARCarMarker;

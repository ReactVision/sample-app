import React, { useState, useEffect } from "react";
import { StyleSheet } from "react-native";
import { Asset } from "expo-asset";

import {
    ViroARScene,
    ViroText,
    ViroMaterials,
    ViroBox,
    Viro3DObject,
    ViroAmbientLight,
    ViroSpotLight,
    ViroQuad,
    ViroNode,
    ViroAnimations,
    ViroARSceneNavigator,
    ViroTrackingStateConstants,
} from "@reactvision/react-viro";

const ARSample: React.FC = () => {
    return (
        <ViroARSceneNavigator
            initialScene={{
                scene: HelloWorldSceneAR,
            }}
        />
    );
};

function HelloWorldSceneAR() {
    const [hasARInitialized, setHasARInitialized] = useState(false);
    const [text, setText] = useState("Initializing AR...");
    const [assetsLoaded, setAssetsLoaded] = useState(false);

    useEffect(() => {
        const loadAssets = async () => {
            try {
                // Load all assets
                const assets = await Asset.loadAsync([
                    require("./assets/grid_bg.jpg"),
                ]);

                const [gridBg] = assets;

                // Initialize materials
                ViroMaterials.createMaterials({
                    grid: {
                        diffuseTexture: {
                            uri: gridBg.localUri || gridBg.uri,
                        },
                    },
                });

                // Initialize animations
                ViroAnimations.registerAnimations({
                    rotate: {
                        properties: {
                            rotateY: "+=90",
                        },
                        duration: 250,
                    },
                });

                setAssetsLoaded(true);
            } catch (error) {
                console.error("Error loading assets:", error);
            }
        };

        loadAssets();
    }, []);

    const onTrackingUpdated = (state: number, reason: number) => {
        if (
            !hasARInitialized &&
            state === ViroTrackingStateConstants.TRACKING_NORMAL
        ) {
            setHasARInitialized(true);
            setText("Hello World!");
        }
    };

    // Don't render AR scene until assets are loaded
    if (!assetsLoaded) {
        // The ARSceneNavigator requires a Scene to be returned, so we provide a minimal one here.
        return (
            <ViroARScene>
                {/* You can customize this loading indicator as needed */}
            </ViroARScene>
        );
    }

    return (
        <ViroARScene onTrackingUpdated={onTrackingUpdated}>
            {/* Text */}
            <ViroText
                text={text}
                scale={[0.5, 0.5, 0.5]}
                position={[0, 0, -1]}
                style={styles.helloWorldTextStyle}
            />

            {/* Rotating Box */}
            <ViroBox
                position={[0, -0.5, -1]}
                animation={{ name: "rotate", run: true, loop: true }}
                scale={[0.3, 0.3, 0.1]}
                materials={["grid"]}
            />

            <ViroAmbientLight color="#aaaaaa" influenceBitMask={1} />

            {/* Spotlight for the ViroBox */}
            <ViroSpotLight
                innerAngle={5}
                outerAngle={90}
                direction={[0, -1, -0.2]}
                position={[0, 3, 1]}
                color="#aaaaaa"
                castsShadow={true}
            />

            {/* Smile Emoji with elements to interact with */}
            <ViroNode
                position={[-0.5, -0.5, -0.5]}
                dragType="FixedToWorld"
                onDrag={() => {}}
            >
                <ViroSpotLight
                    innerAngle={5}
                    outerAngle={45}
                    direction={[0, -1, -0.2]}
                    position={[0, 3, 0]}
                    color="#ffffff"
                    castsShadow={true}
                    influenceBitMask={2}
                    shadowMapSize={2048}
                    shadowNearZ={2}
                    shadowFarZ={5}
                    shadowOpacity={0.7}
                />

                <Viro3DObject
                    // We are using require which shows an eslint warning for VRX files,
                    // so we disable that specific warning here.
                    // eslint-disable-next-line @typescript-eslint/no-require-imports
                    source={require("./assets/emoji_smile/emoji_smile.vrx")}
                    position={[0, 0.2, 0]}
                    scale={[0.2, 0.2, 0.2]}
                    type="VRX"
                    lightReceivingBitMask={3}
                    shadowCastingBitMask={2}
                    transformBehaviors={["billboardY"]}
                    resources={[
                        require("./assets/emoji_smile/emoji_smile_diffuse.png"),
                        require("./assets/emoji_smile/emoji_smile_specular.png"),
                        require("./assets/emoji_smile/emoji_smile_normal.png"),
                    ]}
                />

                <ViroQuad
                    rotation={[-90, 0, 0]}
                    width={0.5}
                    height={0.5}
                    arShadowReceiver={true}
                    lightReceivingBitMask={2}
                />
            </ViroNode>

            {/* Soccer Ball with elements to interact with */}
            <ViroNode
                position={[0.5, -0.5, -0.5]}
                dragType="FixedToWorld"
                onDrag={() => {}}
            >
                <ViroSpotLight
                    innerAngle={5}
                    outerAngle={45}
                    direction={[0, -1, -0.2]}
                    position={[0, 3, 0]}
                    color="#ffffff"
                    castsShadow={true}
                    influenceBitMask={4}
                    shadowMapSize={2048}
                    shadowNearZ={2}
                    shadowFarZ={5}
                    shadowOpacity={0.7}
                />

                <Viro3DObject
                    // We are using require which shows an eslint warning for VRX files,
                    // so we disable that specific warning here.
                    // eslint-disable-next-line @typescript-eslint/no-require-imports
                    source={require("./assets/object_soccerball/object_soccer_ball.vrx")}
                    position={[0, 0.15, 0]}
                    scale={[0.3, 0.3, 0.3]}
                    type="VRX"
                    lightReceivingBitMask={5}
                    shadowCastingBitMask={4}
                    transformBehaviors={["billboardY"]}
                    resources={[
                        require("./assets/object_soccerball/object_soccer_ball_diffuse.png"),
                        require("./assets/object_soccerball/object_soccer_ball_normal.png"),
                        require("./assets/object_soccerball/object_soccer_ball_specular.png"),
                    ]}
                />

                <ViroQuad
                    rotation={[-90, 0, 0]}
                    width={0.5}
                    height={0.5}
                    arShadowReceiver={true}
                    lightReceivingBitMask={4}
                />
            </ViroNode>
        </ViroARScene>
    );
}

const styles = StyleSheet.create({
    helloWorldTextStyle: {
        fontFamily: "Arial",
        fontSize: 30,
        color: "#ffffff",
        textAlignVertical: "center",
        textAlign: "center",
    },
});

export default ARSample;

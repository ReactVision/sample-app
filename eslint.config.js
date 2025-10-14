const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
    expoConfig,
    {
        ignores: ["dist/*"],
        rules: {
            "@typescript-eslint/no-require-imports": [
                "error",
                {
                    allow: ["\\.(png|jpg|jpeg|gif|svg|obj|mtl|hdr|gltf|glb|vrx|mp3|wav)$"],
                },
            ],
        },
    },
]);

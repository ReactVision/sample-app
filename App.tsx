import * as React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import HomeScreen from "./Screens/Home";
import ARCarMarker from "./Screens/ARCarMarker/ARCarMarker";
import ARSample from "./Screens/ARSample/ARSample";
import ARDrivingCar from "./Screens/ARDrivingCarDemo/ARDrivingCar";

const Stack = createNativeStackNavigator();

function RootStack() {
    return (
        <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{ headerShown: false }}
        >
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="ARCarMarker" component={ARCarMarker} />
            <Stack.Screen name="ARSample" component={ARSample} />
            <Stack.Screen name="ARDrivingCar" component={ARDrivingCar} />
        </Stack.Navigator>
    );
}

export default function App() {
    return (
        <NavigationContainer>
            <GestureHandlerRootView>
                <StatusBar style="auto" />
                <RootStack />
            </GestureHandlerRootView>
        </NavigationContainer>
    );
}

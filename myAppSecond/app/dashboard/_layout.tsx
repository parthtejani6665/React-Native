import { Slot } from "expo-router";
import { View ,Text } from "react-native";

export default function DashboardLayout() {
    <View style={{ flex:1 }}>
        <Text style={{ padding: 12, backgroundColor: '#4CAF50', color: 'white'}}>
            📊 DashBoard Header
        </Text>

        <Slot />
    </View>
}
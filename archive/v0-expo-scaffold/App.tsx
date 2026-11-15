import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.mark}>v0</Text>
      <Text style={styles.line}>One-off. Ship first.</Text>
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F1EA',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  mark: {
    fontSize: 48,
    fontWeight: '700',
    letterSpacing: -1,
    color: '#1A1A1A',
  },
  line: {
    marginTop: 8,
    fontSize: 16,
    color: '#5C5C5C',
  },
});

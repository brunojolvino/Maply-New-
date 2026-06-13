import { Link, Stack } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { fonts } from '../constants/theme';
import { useThemeColors } from '../contexts/ThemeContext';

export default function NotFound() {
  const colors = useThemeColors();
  const styles = createStyles(colors);
  return (
    <>
      <Stack.Screen options={{ title: 'Not Found' }} />
      <View style={styles.container}>
        <Text style={styles.title}>Página não encontrada</Text>
        <Link href="/tabs" style={styles.link}>Voltar ao início</Link>
      </View>
    </>
  );
}
const createStyles = (colors: any) => StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.surface },
  title: { fontFamily: fonts.headline, fontSize: 22, color: colors.primary, marginBottom: 12 },
  link: { fontFamily: fonts.bodyBold, color: colors.onTertiaryContainer, fontSize: 16 },
});

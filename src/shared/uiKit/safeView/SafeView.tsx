import { StyleSheet } from 'react-native';
import type { Edge, NativeSafeAreaViewProps } from 'react-native-safe-area-context';
import { SafeAreaView } from 'react-native-safe-area-context';

type SafeViewProps = NativeSafeAreaViewProps;

const NO_EDGES: Edge[] = [];

export const SafeView = ({ edges = NO_EDGES, style, ...props }: SafeViewProps) => (
  <SafeAreaView edges={edges} style={[styles.container, style]} {...props} />
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

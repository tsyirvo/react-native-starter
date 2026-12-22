import type { Meta, StoryObj } from '@storybook/react';
import { View } from 'react-native';
import { StyleSheet } from 'react-native-unistyles';

import { StorybookItem } from '@/shared/components';

import { Stack } from '../Stack';
import { Text as StyledText } from '../Text';

const meta = {
  component: View,
  render: () => (
    <Stack p="spacing_16">
      <StorybookItem title="Text without any props">
        <StyledText>Default styles</StyledText>
      </StorybookItem>

      <StorybookItem title="Text with a custom variant">
        <StyledText variant="medium">Large variant</StyledText>
      </StorybookItem>

      <StorybookItem title="Text with custom styles">
        <StyledText color="positive" style={styles.centeredText}>
          Custom styles
        </StyledText>
      </StorybookItem>

      <StorybookItem title="Text with custom positionning">
        <Stack mt="spacing_32" px="spacing_24" py="spacing_8">
          <StyledText>Custom position</StyledText>
        </Stack>
      </StorybookItem>
    </Stack>
  ),
  title: 'Primitives/Text',
} satisfies Meta<typeof View>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Text: Story = {};

const styles = StyleSheet.create({
  centeredText: {
    textAlign: 'center',
  },
});

import { View } from 'react-native';
import { COLORS } from '../../constants/colors';

export default function Divider({ color = COLORS.borderLight, thickness = 1, style }) {
  return <View style={[{ height: thickness, backgroundColor: color }, style]} />;
}

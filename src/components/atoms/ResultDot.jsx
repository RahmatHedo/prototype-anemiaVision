import { View } from 'react-native';
import { getResultColor } from '../../constants/anemia';
import { COLORS } from '../../constants/colors';

export default function ResultDot({ result, color, size = 10, style }) {
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color || getResultColor(result) || COLORS.textLight,
        },
        style,
      ]}
    />
  );
}

import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Text
} from 'react-native';
import * as Constants from '../../constants';
const { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS } = Constants;

const SearchBar = ({
  placeholder = 'Search...',
  value,
  onChangeText,
  onSearch,
  onClear,
  style,
  showFilters = false,
  onFilterPress,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const handleClear = () => {
    onChangeText('');
    if (onClear) {
      onClear();
    }
  };

  return (
    <View style={[styles.container, style]}>
      <View style={[
        styles.searchContainer,
        isFocused && styles.focused
      ]}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.TEXT_SECONDARY}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onSubmitEditing={onSearch}
          returnKeyType="search"
          {...props}
        />
        
        {value ? (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClear}
          >
            <Text style={styles.clearText}>✕</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.searchButton}
            onPress={onSearch}
          >
            <Text style={styles.searchText}>🔍</Text>
          </TouchableOpacity>
        )}
      </View>
      
      {showFilters && (
        <TouchableOpacity
          style={styles.filterButton}
          onPress={onFilterPress}
        >
          <Text style={styles.filterText}>⚙️</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.MD,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.SURFACE,
    borderRadius: BORDER_RADIUS.MD,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    paddingHorizontal: SPACING.MD,
    minHeight: 44,
  },
  focused: {
    borderColor: COLORS.PRIMARY,
    borderWidth: 2,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_PRIMARY,
    paddingVertical: SPACING.SM,
  },
  clearButton: {
    padding: SPACING.XS,
  },
  clearText: {
    fontSize: FONT_SIZES.LG,
    color: COLORS.TEXT_SECONDARY,
  },
  searchButton: {
    padding: SPACING.XS,
  },
  searchText: {
    fontSize: FONT_SIZES.LG,
    color: COLORS.TEXT_SECONDARY,
  },
  filterButton: {
    marginLeft: SPACING.SM,
    padding: SPACING.SM,
    backgroundColor: COLORS.PRIMARY,
    borderRadius: BORDER_RADIUS.MD,
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterText: {
    fontSize: FONT_SIZES.LG,
    color: COLORS.SURFACE,
  },
});

export default SearchBar;

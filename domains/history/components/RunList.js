/**
 * @fileoverview Optimized FlatList of past runs with getItemLayout.
 */

import React from 'react';
import { FlatList } from 'react-native';
import { RunCard } from './RunCard';
import { EmptyHistory } from './EmptyHistory';

const ITEM_HEIGHT = 96;

export function RunList({ runs = [], onSelectRun, onStartFirstRun, refreshing, onRefresh }) {
  return (
    <FlatList
      data={runs}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <RunCard run={item} onPress={() => onSelectRun?.(item)} />
      )}
      getItemLayout={(_, index) => ({
        length: ITEM_HEIGHT,
        offset: ITEM_HEIGHT * index,
        index,
      })}
      ListEmptyComponent={<EmptyHistory onStart={onStartFirstRun} />}
      refreshing={refreshing}
      onRefresh={onRefresh}
      showsVerticalScrollIndicator={false}
    />
  );
}

export default RunList;


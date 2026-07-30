import React from 'react';
import { StyleSheet, View } from 'react-native';
import { PAGE_REGISTRY } from '../components/ui/pages';
import type { SectionActions } from '../../sections';
import type { PageRoute } from './useSectionActions';

type Props = {
  page: PageRoute;
  actions: SectionActions;
  onClose: () => void;
};

export function PageOverlay({ page, actions, onClose }: Props) {
  const Component = (PAGE_REGISTRY as Record<string, React.ComponentType<any>>)[page.id];
  if (!Component) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Component goBack={onClose} params={page.params} actions={actions} />
    </View>
  );
}

export default PageOverlay;

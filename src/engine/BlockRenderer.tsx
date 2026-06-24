import React from 'react';
import { resolveBlock } from './ComponentRegistry';
import { SDUIBlock } from '../types/sdui';

interface BlockRendererProps {
  block: SDUIBlock;
}

const BlockRendererComponent: React.FC<BlockRendererProps> = ({ block }) => {
  const Component = resolveBlock(block.type);

  if (!Component) {
    // Graceful fallback for unregistered components (like NEW_COMPONENT_V2)
    console.warn(`[SDUI Engine] Unrecognized component type: ${block.type}. Skipping render.`);
    return null;
  }

  return <Component block={block} />;
};

// Wrap in memo to establish critical render isolation boundaries
export const BlockRenderer = React.memo(BlockRendererComponent, (prev, next) => {
  // Rerender when the block object reference itself changes (e.g. content updates, theme switches, or category filters)
  return prev.block === next.block;
});

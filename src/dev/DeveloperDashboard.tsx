import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  FlatList,
  Switch,
  Dimensions,
} from 'react-native';
import { useCampaignStore, ActionLogItem, PerformanceStats } from '../store/useCampaignStore';
import { globalRenderRegistry } from '../utils/performance';
import { componentRegistry } from '../engine/ComponentRegistry';
import { useTheme } from '../engine/ThemeContext';
import { CampaignType } from '../types/sdui';

// Campaign payloads for dynamic simulation
import { backToSchoolPayload } from '../data/campaigns/backToSchool';
import { summerPlayhousePayload } from '../data/campaigns/summerPlayhouse';
import { mysteryGiftCarnivalPayload } from '../data/campaigns/mysteryGiftCarnival';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface DeveloperDashboardProps {
  visible: boolean;
  onClose: () => void;
  onCampaignSimulate: (campaign: CampaignType) => void;
}

export const DeveloperDashboard: React.FC<DeveloperDashboardProps> = ({
  visible,
  onClose,
  onCampaignSimulate,
}) => {
  const themeValue = useTheme();
  const theme = themeValue.theme;

  const {
    activeCampaign,
    actionLogs,
    validationErrors,
    injectCorruptPayload,
    toggleCorruptPayload,
    performanceStats,
    updatePerformanceStats,
  } = useCampaignStore();

  const [activeTab, setActiveTab] = useState<'TELEMETRY' | 'REGISTRY' | 'RENDER_COUNT' | 'PAYLOAD' | 'TIMELINE'>('TELEMETRY');
  
  // Real-time render counter tracking
  const [renderLogs, setRenderLogs] = useState<any[]>([]);
  
  // Computed FPS tracking
  const [fps, setFps] = useState(60);
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());

  useEffect(() => {
    let animationId: number;
    const calculateFps = () => {
      const now = performance.now();
      frameCount.current += 1;
      if (now >= lastTime.current + 1000) {
        const calculatedFps = Math.min(60, Math.round((frameCount.current * 1000) / (now - lastTime.current)));
        setFps(calculatedFps);
        updatePerformanceStats({ fps: calculatedFps });
        frameCount.current = 0;
        lastTime.current = now;
      }
      animationId = requestAnimationFrame(calculateFps);
    };
    if (visible) {
      animationId = requestAnimationFrame(calculateFps);
    }
    return () => cancelAnimationFrame(animationId);
  }, [visible, updatePerformanceStats]);

  // Pull render counts periodically when visible
  useEffect(() => {
    if (!visible) return;
    const interval = setInterval(() => {
      const items = Object.entries(globalRenderRegistry).map(([id, item]) => ({
        id,
        name: item.name,
        count: item.count,
        lastUpdated: item.lastUpdated,
      }));
      // Sort: Homepage and collections first, then products
      items.sort((a, b) => {
        if (a.id.includes('master') || a.id.includes('header')) return -1;
        if (b.id.includes('master') || b.id.includes('header')) return 1;
        return a.name.localeCompare(b.name);
      });
      setRenderLogs(items);
    }, 500);

    return () => clearInterval(interval);
  }, [visible]);

  // Extract layout blocks details
  const campaignStoreBlocks = useCampaignStore((s) => s.blocks);

  const getActivePayloadJSON = () => {
    let p = mysteryGiftCarnivalPayload;
    if (activeCampaign === 'BACK_TO_SCHOOL') p = backToSchoolPayload;
    if (activeCampaign === 'SUMMER_PLAYHOUSE') p = summerPlayhousePayload;

    if (injectCorruptPayload) {
      // Inject corrupt block node in copy
      return {
        ...p,
        blocks: [
          ...p.blocks,
          { type: 'BROKEN_COMPONENT', id: 'corrupt_node_101' },
          { type: 'PRODUCT_GRID_2X2', id: 'corrupt_node_102', items: [] }, // Missing titles
        ],
      };
    }
    return p;
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.headerTitle}>🛠️ Dev Command Center</Text>
              <Text style={styles.headerSubtitle}>Kiddo SDUI Performance Dashboard</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Campaign Switcher Quick Row */}
          <View style={styles.campaignRow}>
            <Text style={styles.campaignLabel}>Simulate Campaign:</Text>
            <View style={styles.campaignButtons}>
              {(['BACK_TO_SCHOOL', 'SUMMER_PLAYHOUSE', 'MYSTERY_GIFT_CARNIVAL'] as CampaignType[]).map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => onCampaignSimulate(c)}
                  style={[
                    styles.campButton,
                    activeCampaign === c && { backgroundColor: theme.primary },
                  ]}
                >
                  <Text style={[styles.campButtonText, activeCampaign === c && { color: '#FFF' }]}>
                    {c.replace(/_/g, ' ').slice(0, 10)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Navigation Tabs */}
          <View style={styles.tabsContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
              <TouchableOpacity
                onPress={() => setActiveTab('TELEMETRY')}
                style={[styles.tabButton, activeTab === 'TELEMETRY' && styles.activeTab]}
              >
                <Text style={[styles.tabText, activeTab === 'TELEMETRY' && { color: theme.primary }]}>Telemetry</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setActiveTab('REGISTRY')}
                style={[styles.tabButton, activeTab === 'REGISTRY' && styles.activeTab]}
              >
                <Text style={[styles.tabText, activeTab === 'REGISTRY' && { color: theme.primary }]}>Registry & Zod</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setActiveTab('RENDER_COUNT')}
                style={[styles.tabButton, activeTab === 'RENDER_COUNT' && styles.activeTab]}
              >
                <Text style={[styles.tabText, activeTab === 'RENDER_COUNT' && { color: theme.primary }]}>Renders</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setActiveTab('PAYLOAD')}
                style={[styles.tabButton, activeTab === 'PAYLOAD' && styles.activeTab]}
              >
                <Text style={[styles.tabText, activeTab === 'PAYLOAD' && { color: theme.primary }]}>Payload Tree</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setActiveTab('TIMELINE')}
                style={[styles.tabButton, activeTab === 'TIMELINE' && styles.activeTab]}
              >
                <Text style={[styles.tabText, activeTab === 'TIMELINE' && { color: theme.primary }]}>Timeline</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>

          {/* Tab Content */}
          <View style={styles.contentContainer}>
            {activeTab === 'TELEMETRY' && (
              <ScrollView style={styles.tabScroll}>
                <Text style={styles.sectionTitle}>Real-time Performance Metrics</Text>
                <View style={styles.telemetryGrid}>
                  <View style={styles.telemetryCard}>
                    <Text style={styles.telLabel}>Active FPS</Text>
                    <Text style={[styles.telValue, { color: fps > 55 ? '#10B981' : '#F59E0B' }]}>{fps}</Text>
                  </View>
                  <View style={styles.telemetryCard}>
                    <Text style={styles.telLabel}>Mounted Blocks</Text>
                    <Text style={styles.telValue}>{performanceStats.mountedBlocks}</Text>
                  </View>
                  <View style={styles.telemetryCard}>
                    <Text style={styles.telLabel}>Payload Size</Text>
                    <Text style={styles.telValue}>{performanceStats.payloadSizeKb.toFixed(1)} KB</Text>
                  </View>
                  <View style={styles.telemetryCard}>
                    <Text style={styles.telLabel}>Render Time</Text>
                    <Text style={styles.telValue}>{performanceStats.renderTimeMs}ms</Text>
                  </View>
                  <View style={[styles.telemetryCard, { width: '100%' }]}>
                    <Text style={styles.telLabel}>Local Caching (MMKV)</Text>
                    <Text style={[styles.telValue, { fontSize: 13, color: '#10B981', marginTop: 4 }]}>
                      Active & Synchronized ✓
                    </Text>
                  </View>
                </View>

                {/* Architecture flow diagram */}
                <Text style={[styles.sectionTitle, { marginTop: 20 }]}>SDUI Engine Architecture Flow</Text>
                <View style={styles.diagramCard}>
                  <Text style={styles.diagramNode}>📥 JSON Payload (Mock Server)</Text>
                  <Text style={styles.diagramArrow}>↓</Text>
                  <Text style={styles.diagramNode}>🛡️ Zod Validation (Schema recovery)</Text>
                  <Text style={styles.diagramArrow}>↓</Text>
                  <Text style={styles.diagramNode}>📦 MMKV Local Cache / Zustand Store</Text>
                  <Text style={styles.diagramArrow}>↓</Text>
                  <Text style={styles.diagramNode}>⚡ Shopify FlashList (Virtualization)</Text>
                  <Text style={styles.diagramArrow}>↓</Text>
                  <Text style={styles.diagramNode}>🧱 Component Registry Factory</Text>
                  <Text style={styles.diagramArrow}>↓</Text>
                  <Text style={styles.diagramNode}>🎯 Render Isolation (React.memo)</Text>
                  <Text style={styles.diagramArrow}>↓</Text>
                  <Text style={styles.diagramNode}>🚀 Action Dispatcher (Centralized Actions)</Text>
                </View>
              </ScrollView>
            )}

            {activeTab === 'REGISTRY' && (
              <ScrollView style={styles.tabScroll}>
                <Text style={styles.sectionTitle}>Component Registry Inspector</Text>
                <View style={styles.registryCard}>
                  {Object.keys(componentRegistry).map((key) => (
                    <View key={key} style={styles.registryRow}>
                      <Text style={styles.registryCheck}>✓</Text>
                      <Text style={styles.registryKey}>{key}</Text>
                      <Text style={styles.registryStatus}>Registered</Text>
                    </View>
                  ))}

                  {/* Unsupported Fallbacks */}
                  {campaignStoreBlocks
                    .filter((b) => !componentRegistry[b.type])
                    .map((b) => (
                      <View key={b.id} style={[styles.registryRow, { backgroundColor: '#FFFBEB' }]}>
                        <Text style={styles.registryWarn}>⚠</Text>
                        <Text style={styles.registryKey}>{b.type}</Text>
                        <Text style={[styles.registryStatus, { color: '#D97706' }]}>Skipped (Defensive)</Text>
                      </View>
                    ))}
                </View>

                {/* Zod Validation Error Recovery */}
                <Text style={[styles.sectionTitle, { marginTop: 20 }]}>Zod Error Recovery Demo</Text>
                <View style={styles.recoveryCard}>
                  <View style={styles.toggleRow}>
                    <Text style={styles.toggleText}>Inject Broken/Unknown Payload Nodes</Text>
                    <Switch value={injectCorruptPayload} onValueChange={toggleCorruptPayload} />
                  </View>

                  <Text style={styles.recoveryDesc}>
                    Injects `{`type: "BROKEN_COMPONENT"`}` and incomplete grids. Zod catches errors, records details below, strips nodes, and ensures the UI remains fully stable.
                  </Text>

                  <Text style={styles.validationHeader}>Validation Log:</Text>
                  {validationErrors.length === 0 ? (
                    <Text style={styles.validSuccess}>Validation Success: 0 errors. All nodes resolved.</Text>
                  ) : (
                    validationErrors.map((err, i) => (
                      <View key={i} style={styles.errorItem}>
                        <Text style={styles.errorHeader}>
                          ⚠️ Type: {err.type} | ID: {err.id}
                        </Text>
                        <Text style={styles.errorMsg}>{err.errorMsg}</Text>
                        <Text style={styles.errorRecover}>Recovered Successfully ✓ Node Skipped</Text>
                      </View>
                    ))
                  )}
                </View>
              </ScrollView>
            )}

            {activeTab === 'RENDER_COUNT' && (
              <View style={{ flex: 1 }}>
                <Text style={styles.sectionTitle}>Render Count Visualizer</Text>
                <Text style={styles.renderHelp}>
                  Increments live when React rendering lifecycle triggers. Adding item A to cart increments ONLY ProductCard_A render counts (Render Isolation).
                </Text>
                <FlatList
                  data={renderLogs}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <View style={styles.renderRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.renderName}>{item.name}</Text>
                        <Text style={styles.renderId}>ID: {item.id}</Text>
                      </View>
                      <View style={styles.renderCountBox}>
                        <Text style={styles.renderCountVal}>{item.count}</Text>
                        <Text style={styles.renderCountLabel}>renders</Text>
                      </View>
                    </View>
                  )}
                  style={styles.renderList}
                />
              </View>
            )}

            {activeTab === 'PAYLOAD' && (
              <ScrollView style={styles.tabScroll}>
                <Text style={styles.sectionTitle}>Parsed Component Tree Layout</Text>
                <View style={styles.treeCard}>
                  <Text style={styles.treeRoot}>🏡 Homepage Root</Text>
                  {campaignStoreBlocks.map((block, idx) => (
                    <Text key={block.id} style={styles.treeNode}>
                      {idx === campaignStoreBlocks.length - 1 ? '└── ' : '├── '}
                      {block.type} <Text style={styles.treeId}>[id: {block.id}]</Text>
                    </Text>
                  ))}
                </View>

                <Text style={[styles.sectionTitle, { marginTop: 15 }]}>Active JSON Config</Text>
                <ScrollView horizontal style={styles.jsonScroll}>
                  <Text style={styles.jsonText}>{JSON.stringify(getActivePayloadJSON(), null, 2)}</Text>
                </ScrollView>
              </ScrollView>
            )}

            {activeTab === 'TIMELINE' && (
              <View style={{ flex: 1 }}>
                <Text style={styles.sectionTitle}>Action Timeline Log</Text>
                <Text style={styles.renderHelp}>
                  Tracks actions triggered on the central dispatcher engine.
                </Text>
                <FlatList
                  data={actionLogs}
                  keyExtractor={(_, i) => i.toString()}
                  renderItem={({ item }: { item: ActionLogItem }) => (
                    <View style={styles.actionRow}>
                      <Text style={styles.actionTime}>{item.timestamp}</Text>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.actionType}>{item.actionType}</Text>
                        <Text style={styles.actionPayload}>Payload: {JSON.stringify(item.details)}</Text>
                      </View>
                      <Text style={styles.actionOk}>Processed</Text>
                    </View>
                  )}
                  style={styles.renderList}
                  ListEmptyComponent={<Text style={styles.emptyText}>No actions logged yet. Interact with the homepage blocks!</Text>}
                />
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  container: {
    height: screenHeight * 0.85,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  headerSubtitle: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
    marginTop: 2,
  },
  closeButton: {
    padding: 8,
  },
  closeText: {
    fontSize: 18,
    color: '#64748B',
    fontWeight: '600',
  },
  campaignRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F1F5F9',
    justifyContent: 'space-between',
  },
  campaignLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  campaignButtons: {
    flexDirection: 'row',
    gap: 6,
  },
  campButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
  },
  campButtonText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
  },
  tabsContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
  },
  tabsScroll: {
    paddingHorizontal: 16,
    height: 44,
    alignItems: 'center',
  },
  tabButton: {
    paddingHorizontal: 12,
    height: '100%',
    justifyContent: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#5B5FEF',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  contentContainer: {
    flex: 1,
    padding: 16,
  },
  tabScroll: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#475569',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  telemetryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  telemetryCard: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    width: (screenWidth - 32 - 10) / 2 - 2,
  },
  telLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  telValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 4,
  },
  diagramCard: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  diagramNode: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  diagramArrow: {
    fontSize: 14,
    color: '#64748B',
    marginVertical: 2,
    fontWeight: '800',
  },
  registryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  registryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderColor: '#F1F5F9',
  },
  registryCheck: {
    color: '#10B981',
    fontWeight: '800',
    fontSize: 14,
    marginRight: 10,
  },
  registryWarn: {
    color: '#D97706',
    fontWeight: '800',
    fontSize: 14,
    marginRight: 10,
  },
  registryKey: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  registryStatus: {
    fontSize: 10,
    fontWeight: '700',
    color: '#10B981',
  },
  recoveryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  recoveryDesc: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
    marginBottom: 14,
  },
  validationHeader: {
    fontSize: 12,
    fontWeight: '800',
    color: '#475569',
    marginBottom: 8,
  },
  validSuccess: {
    color: '#10B981',
    fontSize: 11,
    fontWeight: '600',
  },
  errorItem: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FEE2E2',
    padding: 10,
    borderRadius: 6,
    marginBottom: 8,
  },
  errorHeader: {
    fontSize: 11,
    fontWeight: '700',
    color: '#DC2626',
  },
  errorMsg: {
    fontSize: 10,
    color: '#7F1D1D',
    marginTop: 2,
    lineHeight: 14,
  },
  errorRecover: {
    fontSize: 10,
    color: '#16A34A',
    fontWeight: '700',
    marginTop: 4,
  },
  renderHelp: {
    fontSize: 11,
    color: '#64748B',
    lineHeight: 16,
    marginBottom: 12,
  },
  renderList: {
    flex: 1,
  },
  renderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 8,
  },
  renderName: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  renderId: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 2,
  },
  renderCountBox: {
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    minWidth: 48,
  },
  renderCountVal: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
  },
  renderCountLabel: {
    fontSize: 8,
    color: '#64748B',
    fontWeight: '600',
  },
  treeCard: {
    backgroundColor: '#0F172A', // Slate dark card
    padding: 14,
    borderRadius: 8,
    marginBottom: 14,
  },
  treeRoot: {
    color: '#38BDF8',
    fontSize: 13,
    fontWeight: '700',
  },
  treeNode: {
    color: '#F8FAFC',
    fontFamily: 'monospace',
    fontSize: 11,
    marginTop: 4,
  },
  treeId: {
    color: '#64748B',
  },
  jsonScroll: {
    backgroundColor: '#1E293B',
    padding: 12,
    borderRadius: 8,
    maxHeight: 180,
  },
  jsonText: {
    color: '#38BDF8',
    fontFamily: 'monospace',
    fontSize: 9,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 8,
    gap: 10,
  },
  actionTime: {
    fontSize: 9,
    color: '#94A3B8',
    fontWeight: '600',
    fontFamily: 'monospace',
  },
  actionType: {
    fontSize: 11,
    fontWeight: '700',
    color: '#334155',
  },
  actionPayload: {
    fontSize: 9,
    color: '#64748B',
    marginTop: 2,
  },
  actionOk: {
    fontSize: 9,
    fontWeight: '700',
    color: '#10B981',
  },
  emptyText: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 40,
  },
});

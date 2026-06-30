import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PlayButton } from './components/PlayButton';
import { OrderPicker } from './components/OrderPicker';
import { RouteOrderPanel } from './components/RouteOrderPanel';
import { StatsPanel } from './components/StatsPanel';
import { StrategyControls } from './components/StrategyControls';
import { WarehouseGrid } from './components/WarehouseGrid';
import { computeRoutes, type RouteStrategy } from './routing/optimizer';
import { applySlotting } from './routing/slotting';
import { PRESET_BIN_IDS, WAREHOUSE } from './warehouse/layout';
import type { Bin, Point } from './warehouse/types';
import { animateBinPositions } from './utils/binAnimation';

function App() {
  const [selectedBinIds, setSelectedBinIds] = useState<string[]>([]);
  const [animationPosition, setAnimationPosition] = useState<Point | null>(null);
  const [routingStrategy, setRoutingStrategy] = useState<RouteStrategy>('two-opt');
  const [slottingEnabled, setSlottingEnabled] = useState(false);
  const [showNaiveRoute, setShowNaiveRoute] = useState(true);
  const [showOptimizedRoute, setShowOptimizedRoute] = useState(true);

  const [routeBins, setRouteBins] = useState<Bin[]>(WAREHOUSE.bins);
  const [visualBins, setVisualBins] = useState<Bin[]>(WAREHOUSE.bins);
  const visualBinsRef = useRef(visualBins);
  visualBinsRef.current = visualBins;
  const cancelAnimRef = useRef<(() => void) | null>(null);

  const handleSlottingChange = useCallback((enabled: boolean) => {
    setSlottingEnabled(enabled);
    const target = enabled
      ? applySlotting(WAREHOUSE, WAREHOUSE.bins)
      : WAREHOUSE.bins.map((b) => ({ ...b, position: { ...b.position } }));

    cancelAnimRef.current?.();
    cancelAnimRef.current = animateBinPositions(
      visualBinsRef.current,
      target,
      setVisualBins,
      () => setRouteBins(target),
    );
  }, []);

  useEffect(() => {
    return () => cancelAnimRef.current?.();
  }, []);

  const warehouseForRoutes = useMemo(
    () => ({ ...WAREHOUSE, bins: routeBins }),
    [routeBins],
  );

  const selectedBins = useMemo(
    () =>
      selectedBinIds
        .map((id) => routeBins.find((b) => b.id === id))
        .filter((b): b is Bin => b !== undefined),
    [selectedBinIds, routeBins],
  );

  const selectedBinsOriginal = useMemo(
    () =>
      selectedBinIds
        .map((id) => WAREHOUSE.bins.find((b) => b.id === id))
        .filter((b): b is Bin => b !== undefined),
    [selectedBinIds],
  );

  const { naive, optimized: selectedRoute } = useMemo(
    () => computeRoutes(warehouseForRoutes, selectedBins, routingStrategy),
    [warehouseForRoutes, selectedBins, routingStrategy],
  );

  const tierSteps = useMemo(() => {
    const baseline = computeRoutes(WAREHOUSE, selectedBinsOriginal, 'naive');
    const nn = computeRoutes(WAREHOUSE, selectedBinsOriginal, 'nearest-neighbor');
    const twoOpt = computeRoutes(WAREHOUSE, selectedBinsOriginal, 'two-opt');
    return {
      naive: baseline.naive.totalSteps,
      nearestNeighbor: nn.optimized.totalSteps,
      twoOpt: twoOpt.optimized.totalSteps,
    };
  }, [selectedBinsOriginal]);

  const slottedSteps = useMemo(() => {
    if (!slottingEnabled) return null;
    return computeRoutes(warehouseForRoutes, selectedBins, routingStrategy).optimized
      .totalSteps;
  }, [slottingEnabled, warehouseForRoutes, selectedBins, routingStrategy]);

  const playPath = selectedRoute.fullPath;
  const playRouteKey = `${routingStrategy}:${slottingEnabled}:${selectedBinIds.join(',')}:${playPath.length}`;

  const optimizedVisitOrder = useMemo(() => {
    const order = new Map<string, number>();
    selectedRoute.stopOrder.forEach((bin, i) => order.set(bin.id, i + 1));
    return order;
  }, [selectedRoute.stopOrder]);

  const handleBinToggle = useCallback((binId: string) => {
    setSelectedBinIds((prev) =>
      prev.includes(binId) ? prev.filter((id) => id !== binId) : [...prev, binId],
    );
  }, []);

  const handlePreset = useCallback(() => {
    setSelectedBinIds(PRESET_BIN_IDS);
  }, []);

  const handleClear = useCallback(() => {
    setSelectedBinIds([]);
    setAnimationPosition(null);
  }, []);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50">
      <header className="shrink-0 border-b border-slate-200 bg-white px-4 py-2">
        <h1 className="text-lg font-bold tracking-tight text-slate-900">
          Warehouse Pick-Path Optimizer
        </h1>
        <p className="text-xs text-slate-500">
          Compare naive vs. optimized pick routes with real grid pathfinding
        </p>
      </header>

      <div className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-2">
        <StrategyControls
          compact
          routingStrategy={routingStrategy}
          onRoutingStrategyChange={setRoutingStrategy}
          slottingEnabled={slottingEnabled}
          onSlottingChange={handleSlottingChange}
        />
        <div className="h-8 w-px shrink-0 bg-slate-200" />
        <StatsPanel
          compact
          naiveSteps={tierSteps.naive}
          nearestNeighborSteps={tierSteps.nearestNeighbor}
          twoOptSteps={tierSteps.twoOpt}
          slottedSteps={slottedSteps}
          selectedStrategy={routingStrategy}
          slottingEnabled={slottingEnabled}
        />
      </div>

      <main className="flex min-h-0 flex-1 items-stretch gap-2 p-2">
        <div className="flex h-full min-h-0 min-w-0 flex-[13]">
          <WarehouseGrid
            warehouse={WAREHOUSE}
            displayBins={visualBins}
            selectedBinIds={new Set(selectedBinIds)}
            naiveRoute={naive}
            optimizedRoute={selectedRoute}
            showNaiveRoute={showNaiveRoute}
            showOptimizedRoute={showOptimizedRoute}
            onShowNaiveRouteChange={setShowNaiveRoute}
            onShowOptimizedRouteChange={setShowOptimizedRoute}
            animationPosition={animationPosition}
            optimizedVisitOrder={optimizedVisitOrder}
            onBinClick={handleBinToggle}
            toolbarExtra={
              <PlayButton
                compact
                path={playPath}
                routeKey={playRouteKey}
                onPositionChange={setAnimationPosition}
              />
            }
          />
        </div>

        <div className="flex h-full min-h-0 min-w-0 flex-[7] flex-col gap-2">
          <div className="flex min-h-0 flex-[3] flex-col">
            <RouteOrderPanel
              compact
              naiveStopOrder={naive.stopOrder}
              optimizedStopOrder={selectedRoute.stopOrder}
              routingStrategy={routingStrategy}
            />
          </div>
          <div className="flex min-h-0 flex-[2] flex-col">
            <OrderPicker
              compact
              bins={visualBins}
              selectedBinIds={selectedBinIds}
              onBinToggle={handleBinToggle}
              onPreset={handlePreset}
              onClear={handleClear}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;

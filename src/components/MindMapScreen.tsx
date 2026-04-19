import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLanguage } from '../services/i18n';
import { Share2, ChevronLeft, MessageSquare, ZoomIn, ZoomOut, Maximize, Plus, Minus } from 'lucide-react';
import { cn } from '../lib/utils';

interface MindMapNodeData {
  name: string;
  children?: MindMapNodeData[];
  id?: string;
}

interface MindMapScreenProps {
  data: MindMapNodeData;
  onBack: () => void;
  onChat: () => void;
}

// Add IDs to the raw data
const addIds = (node: any, id = 'root'): MindMapNodeData => ({
  ...node,
  id,
  children: node.children ? node.children.map((c: any, i: number) => addIds(c, `${id}-${i}`)) : []
});

export const MindMapScreen: React.FC<MindMapScreenProps> = ({ data, onBack, onChat }) => {
  const { t } = useLanguage();
  const constraintsRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['root']));
  const [isLandscape, setIsLandscape] = useState(false);

  if (!data) {
    return (
      <div className="fixed inset-0 z-[100] h-[100dvh] w-full bg-surface text-white p-6 flex flex-col items-center justify-center">
        <p className="text-on-surface-variant mb-4">No mind map data available</p>
        <button onClick={onBack} className="px-6 py-2 bg-primary text-on-primary rounded-full uppercase tracking-widest text-xs font-bold">{t('backToCanvas')}</button>
      </div>
    );
  }

  // Handle orientation change
  useEffect(() => {
    const checkOrientation = () => {
      setIsLandscape(window.innerWidth > window.innerHeight);
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    return () => window.removeEventListener('resize', checkOrientation);
  }, []);

  // Process data once
  const processedData = useMemo(() => addIds(data), [data]);

  const toggleNode = (id: string) => {
    setExpandedNodes(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleZoomIn = () => setScale(s => Math.min(s + 0.2, 3));
  const handleZoomOut = () => setScale(s => Math.max(s - 0.2, 0.3));
  const handleResetZoom = () => setScale(1);

  // Calculate layout
  const layout = useMemo(() => {
    const nodes: any[] = [];
    const links: any[] = [];
    let minX = 0, maxX = 0, minY = 0, maxY = 0;

    const traverse = (
      node: MindMapNodeData,
      depth: number,
      angleStart: number,
      angleEnd: number,
      cx: number,
      cy: number,
      parentId: string | null
    ) => {
      const isExpanded = node.id ? expandedNodes.has(node.id) : false;
      const hasChildren = node.children && node.children.length > 0;
      
      const angle = (angleStart + angleEnd) / 2;
      
      // Calculate radius based on depth - Increased to prevent overlapping
      let radius = 0;
      if (depth === 1) radius = Math.max(450, (node.children?.length || 1) * 80);
      else if (depth > 1) radius = 350;

      const x = depth === 0 ? 0 : cx + Math.cos(angle) * radius;
      const y = depth === 0 ? 0 : cy + Math.sin(angle) * radius;

      const nodeWidth = depth === 0 ? 280 : 200;
      const nodeHeight = 120; 
      
      minX = Math.min(minX, x - nodeWidth / 2);
      maxX = Math.max(maxX, x + nodeWidth / 2);
      minY = Math.min(minY, y - nodeHeight / 2);
      maxY = Math.max(maxY, y + nodeHeight / 2);

      nodes.push({ ...node, x, y, depth, hasChildren, isExpanded, parentId });

      if (parentId) {
        links.push({ source: parentId, target: node.id, x1: cx, y1: cy, x2: x, y2: y });
      }

      if (isExpanded && hasChildren) {
        const childCount = node.children!.length;
        // Wider sweep for deeper levels to avoid overlap
        const sweep = depth === 0 ? Math.PI * 2 : Math.PI; 
        const start = depth === 0 ? -Math.PI/2 : angle - sweep / 2;
        const step = sweep / childCount;

        node.children!.forEach((child, i) => {
          traverse(child, depth + 1, start + i * step, start + (i + 1) * step, x, y, node.id || null);
        });
      }
    };

    traverse(processedData, 0, 0, Math.PI * 2, 0, 0, null);
    return { 
      nodes, 
      links, 
      bounds: { width: maxX - minX, height: maxY - minY } 
    };
  }, [processedData, expandedNodes]);

  // Auto-scale to fit screen
  useEffect(() => {
    if (layout.bounds.width > 0 && layout.bounds.height > 0) {
      const paddingX = window.innerWidth < 768 ? 40 : 120;
      const paddingY = window.innerWidth < 768 ? 200 : 160; // More padding for header/footer
      const scaleX = (window.innerWidth - paddingX) / layout.bounds.width;
      const scaleY = (window.innerHeight - paddingY) / layout.bounds.height;
      setScale(Math.min(scaleX, scaleY, 1));
    }
  }, [layout.bounds.width, layout.bounds.height]);

  return (
    <div className="fixed inset-0 z-[100] h-[100dvh] w-full bg-[#050505] text-white flex flex-col overflow-hidden">
      {/* Header */}
      <div className={cn(
        "absolute top-0 left-0 right-0 p-4 md:p-6 z-50 flex justify-between items-start pointer-events-none transition-all",
        isLandscape ? "opacity-50 hover:opacity-100" : ""
      )}>
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={onBack}
          className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors bg-[#050505]/80 backdrop-blur-md py-2 px-4 rounded-full pointer-events-auto border border-white/10"
        >
          <ChevronLeft size={20} />
          <span className="text-sm uppercase tracking-widest font-medium hidden sm:inline">{t('backToCanvas')}</span>
        </motion.button>
        
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-right hidden md:block"
        >
          <div className="flex items-center justify-end gap-3 mb-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-xs uppercase tracking-[0.2em] text-primary font-bold">
              {t('visualIntelligence')}
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight leading-none">
            {t('intelligenceRefined')}
          </h1>
        </motion.div>
      </div>

      {/* Zoom Controls */}
      <div className="absolute top-24 left-4 md:top-1/2 md:-translate-y-1/2 md:left-6 z-50 flex flex-col gap-2 pointer-events-auto">
        <button onClick={handleZoomIn} className="w-10 h-10 bg-zinc-900/80 backdrop-blur border border-white/10 rounded-full flex items-center justify-center hover:bg-zinc-800 transition-colors">
          <ZoomIn size={18} />
        </button>
        <button onClick={handleResetZoom} className="w-10 h-10 bg-zinc-900/80 backdrop-blur border border-white/10 rounded-full flex items-center justify-center hover:bg-zinc-800 transition-colors">
          <Maximize size={18} />
        </button>
        <button onClick={handleZoomOut} className="w-10 h-10 bg-zinc-900/80 backdrop-blur border border-white/10 rounded-full flex items-center justify-center hover:bg-zinc-800 transition-colors">
          <ZoomOut size={18} />
        </button>
      </div>

      {/* Draggable Canvas Area */}
      <div 
        ref={constraintsRef} 
        className="flex-1 relative overflow-hidden cursor-grab active:cursor-grabbing"
      >
        <motion.div
          drag
          dragConstraints={{ left: -2000, right: 2000, top: -2000, bottom: 2000 }}
          dragElastic={0.1}
          initial={{ x: 0, y: 0 }}
          animate={{ scale }}
          transition={{ type: 'spring', damping: 25, stiffness: 120 }}
          className="absolute inset-0 flex items-center justify-center w-full h-full origin-center"
        >
          <div className="relative w-0 h-0">
            {/* SVG Connections Layer */}
            <svg className="absolute inset-0 pointer-events-none overflow-visible" style={{ width: 0, height: 0 }}>
              <AnimatePresence>
                {layout.links.map((link) => (
                  <motion.line
                    key={`${link.source}-${link.target}`}
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 0.4 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    x1={link.x1}
                    y1={link.y1}
                    x2={link.x2}
                    y2={link.y2}
                    stroke="white"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                ))}
              </AnimatePresence>
            </svg>

            {/* Nodes */}
            <AnimatePresence>
              {layout.nodes.map((node) => (
                <motion.div
                  key={node.id}
                  initial={{ opacity: 0, scale: 0, x: node.parentId ? 0 : node.x, y: node.parentId ? 0 : node.y }}
                  animate={{ opacity: 1, scale: 1, x: node.x, y: node.y }}
                  exit={{ opacity: 0, scale: 0, x: node.parentId ? 0 : node.x, y: node.parentId ? 0 : node.y }}
                  transition={{ type: 'spring', damping: 15, stiffness: 100 }}
                  className={cn(
                    "absolute z-20 -translate-x-1/2 -translate-y-1/2 pointer-events-auto",
                    node.depth === 0 ? "w-[240px] md:w-[280px]" : "w-[160px] md:w-[200px]"
                  )}
                >
                  <div 
                    className={cn(
                      "relative p-4 md:p-5 rounded-2xl shadow-2xl transition-all border",
                      node.depth === 0 
                        ? "bg-surface-container-high text-on-surface border-primary border-2 text-center p-6 md:p-8 rounded-[2rem]" 
                        : "bg-surface-container-low/90 backdrop-blur-sm border-outline-variant/20 text-on-surface hover:border-primary/50"
                    )}
                  >
                    {node.depth === 0 && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-on-primary px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest whitespace-nowrap">
                        {t('coreConcept')}
                      </div>
                    )}
                    
                    {node.depth > 0 && (
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] uppercase tracking-widest font-bold text-primary">
                          {t('nodes')}
                        </span>
                        {node.hasChildren && (
                          <button 
                            onClick={(e) => { e.stopPropagation(); toggleNode(node.id); }}
                            className="w-6 h-6 rounded-full bg-surface-container-highest hover:bg-primary hover:text-on-primary flex items-center justify-center transition-colors text-on-surface-variant"
                          >
                            {node.isExpanded ? <Minus size={12} /> : <Plus size={12} />}
                          </button>
                        )}
                      </div>
                    )}

                    <h2 className={cn(
                      "font-medium leading-tight break-words",
                      node.depth === 0 ? "text-lg md:text-xl font-semibold" : "text-xs md:text-sm tracking-tight"
                    )}>
                      {node.name}
                    </h2>
                    
                    {node.depth === 0 && node.hasChildren && (
                      <button 
                        onClick={(e) => { e.stopPropagation(); toggleNode(node.id); }}
                        className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                      >
                        {node.isExpanded ? <Minus size={16} /> : <Plus size={16} />}
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      {/* Footer Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className={cn(
          "absolute pointer-events-auto z-50 flex gap-2 sm:gap-4 transition-all duration-300",
          isLandscape 
            ? "right-4 top-1/2 -translate-y-1/2 flex-col" 
            : "bottom-4 sm:bottom-8 left-1/2 -translate-x-1/2 flex-row w-[calc(100%-2rem)] max-w-md justify-center"
        )}
      >
        <button className={cn(
          "flex-1 sm:flex-none flex items-center justify-center gap-2 sm:gap-3 bg-surface-container-high text-on-surface border border-outline-variant/20 rounded-full font-bold uppercase tracking-widest text-[10px] md:text-xs hover:bg-surface-bright transition-colors group shadow-2xl",
          isLandscape ? "w-12 h-12 p-0" : "px-4 py-3 sm:px-6 sm:py-3 md:px-8 md:py-4"
        )}>
          <Share2 size={16} className="group-hover:scale-110 transition-transform text-primary shrink-0" />
          {!isLandscape && <span className="truncate">{t('exportMap')}</span>}
        </button>
        <button 
          onClick={onChat}
          className={cn(
            "flex-1 sm:flex-none flex items-center justify-center gap-2 sm:gap-3 bg-primary text-on-primary rounded-full font-bold uppercase tracking-widest text-[10px] md:text-xs hover:bg-primary-dim transition-colors group shadow-2xl",
            isLandscape ? "w-12 h-12 p-0" : "px-4 py-3 sm:px-6 sm:py-3 md:px-8 md:py-4"
          )}
        >
          <MessageSquare size={16} className="group-hover:scale-110 transition-transform shrink-0" />
          {!isLandscape && <span className="truncate">{t('chatWithMrmaks')}</span>}
        </button>
      </motion.div>
    </div>
  );
};

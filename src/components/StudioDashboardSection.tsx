import React, { useState } from 'react';
import { motion } from 'motion/react';
import { RefreshCw } from 'lucide-react';
import { MOTION_SPRING } from '../utils/motionSystem';
import { SplitHeading } from './SplitHeading';

interface PipelineToggle {
  id: string;
  label: string;
  detail: string;
  enabled: boolean;
}

interface DeliverableTask {
  id: string;
  title: string;
  eta: string;
  checked: boolean;
}

interface QueueCard {
  id: string;
  project: string;
  client: string;
  stage: string;
  turnaround: string;
}

const INITIAL_TOGGLES: PipelineToggle[] = [
  {
    id: 'hdr-grade',
    label: 'DaVinci 4K HDR Mastering',
    detail: 'AI-assisted LUT matching across Rec.709 + HDR exports',
    enabled: true,
  },
  {
    id: 'vertical-master',
    label: 'Vertical 9:16 Safe-Zone Framing',
    detail: 'Neural subject tracking & Reels safe-margin validation',
    enabled: true,
  },
  {
    id: 'sound-stems',
    label: 'Spatial SFX & Dialogue Stems',
    detail: 'AI stem isolation across vocal, score, and foley layers',
    enabled: false,
  },
];

const INITIAL_TASKS: DeliverableTask[] = [
  { id: 't1', title: 'Neural Color LUT Calibration', eta: 'Day 2', checked: true },
  { id: 't2', title: 'Kinetic Typography Cut', eta: 'Day 4', checked: true },
  { id: 't3', title: 'Sound Design & SFX Mix', eta: 'Day 5', checked: false },
  { id: 't4', title: 'Source Files Handoff', eta: 'Day 7', checked: false },
];

const QUEUE_CARDS: QueueCard[] = [
  {
    id: 'q1',
    project: 'Matte 720S Unveil',
    client: 'Apex Exotics',
    stage: 'AI Color Final',
    turnaround: '24h left',
  },
  {
    id: 'q2',
    project: 'Lumina Launch Campaign',
    client: 'Lumina Botanicals',
    stage: 'Motion Cut',
    turnaround: '3d left',
  },
  {
    id: 'q3',
    project: 'Prism Arena Aftermovie',
    client: 'Prism Concerts',
    stage: 'Audio Master',
    turnaround: '48h left',
  },
];

type WorkflowPresetId = 'cinema' | 'neural-reels' | 'spatial-audio';

const WORKFLOW_PRESETS: Array<{
  id: WorkflowPresetId;
  label: string;
  enabledIds: string[];
}> = [
  {
    id: 'cinema',
    label: 'Cinema Grade',
    enabledIds: ['hdr-grade', 'vertical-master'],
  },
  {
    id: 'neural-reels',
    label: 'Neural Retention',
    enabledIds: ['hdr-grade', 'vertical-master', 'sound-stems'],
  },
  {
    id: 'spatial-audio',
    label: 'Spatial Mastering',
    enabledIds: ['hdr-grade', 'sound-stems'],
  },
];

export function StudioDashboardSection() {
  const [toggles, setToggles] = useState<PipelineToggle[]>(INITIAL_TOGGLES);
  const [tasks, setTasks] = useState<DeliverableTask[]>(INITIAL_TASKS);
  const [activePreset, setActivePreset] = useState<WorkflowPresetId>('cinema');
  const [isLoadingSkeleton, setIsLoadingSkeleton] = useState(false);

  const handleSelectPreset = (presetId: WorkflowPresetId) => {
    setActivePreset(presetId);
    const preset = WORKFLOW_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setToggles((prev) =>
      prev.map((item) => ({
        ...item,
        enabled: preset.enabledIds.includes(item.id),
      }))
    );
  };

  const handleToggleSwitch = (id: string) => {
    setToggles((prev) =>
      prev.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item))
    );
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, checked: !task.checked } : task))
    );
  };

  const handleTriggerSkeletonRefresh = () => {
    setIsLoadingSkeleton(true);
    window.setTimeout(() => {
      setIsLoadingSkeleton(false);
    }, 900);
  };

  const completedCount = tasks.filter((t) => t.checked).length;

  return (
    <section
      aria-labelledby="dashboard-heading"
      data-testid="studio-dashboard-section"
      className="py-14 sm:py-20 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl 2xl:max-w-[1320px] min-[2200px]:max-w-[1440px]">
        <div className="glass-panel p-5 sm:p-10">
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium tracking-widest text-purple-300 uppercase mb-2">
                AI-Assisted Production Suite
              </p>
              <SplitHeading
                as="h2"
                id="dashboard-heading"
                className="text-2xl sm:text-3xl md:text-4xl font-semibold tracking-tight text-white"
              >
                Real-Time Studio{' '}
                <span className="font-serif italic font-semibold text-purple-300">Workflow</span>
              </SplitHeading>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Interactive AI Pipeline Preset Segmented Selector */}
              <div
                role="group"
                aria-label="Workflow Preset"
                className="glass-inset inline-flex flex-wrap items-center justify-center gap-0.5 rounded-2xl sm:rounded-full p-1 max-w-full"
              >
                {WORKFLOW_PRESETS.map((preset) => {
                  const selected = activePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSelectPreset(preset.id)}
                      className={`h-8 px-3 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        selected
                          ? 'bg-white/[0.18] text-white border border-white/28 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]'
                          : 'text-zinc-300 hover:text-white border border-transparent'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleTriggerSkeletonRefresh}
                disabled={isLoadingSkeleton}
                className="glass-btn-subtle inline-flex h-10 items-center gap-2 rounded-full px-4 text-xs sm:text-sm font-medium text-white transition-colors hover:bg-white/[0.18] hover:border-white/30 cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSkeleton ? 'animate-spin' : ''}`} />
                <span>{isLoadingSkeleton ? 'Syncing Queue…' : 'Sync Production Queue'}</span>
              </button>
            </div>
          </div>

          {/* Interactive Controls Split: Spring Toggles + SVG Checkboxes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Spring Bounce Toggle Switches */}
            <div className="glass-inset rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/12 pb-3">
                <span className="text-sm font-semibold text-white">Pipeline Specifications</span>
                <span className="text-xs text-zinc-200/80 tabular-nums">
                  {toggles.filter((t) => t.enabled).length} / {toggles.length} active
                </span>
              </div>

              {toggles.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 py-1"
                >
                  <div>
                    <div className="text-sm font-medium text-white">{item.label}</div>
                    <div className="text-xs text-zinc-300/80">{item.detail}</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.enabled}
                    aria-label={item.label}
                    onClick={() => handleToggleSwitch(item.id)}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border p-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                      item.enabled
                        ? 'bg-violet-400/70 border-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]'
                        : 'bg-white/[0.08] border-white/22'
                    }`}
                  >
                    <motion.span
                      layout
                      transition={MOTION_SPRING}
                      className="block h-5 w-5 rounded-full bg-white shadow-sm"
                      style={{
                        x: item.enabled ? 20 : 0,
                      }}
                    />
                  </button>
                </div>
              ))}
            </div>

            {/* SVG Stroke-Dashoffset Animated Checkboxes */}
            <div className="glass-inset rounded-2xl p-5 space-y-3.5">
              <div className="flex items-center justify-between border-b border-white/12 pb-3">
                <span className="text-sm font-semibold text-white">Delivery Checklist</span>
                <span className="text-xs text-zinc-200/80 tabular-nums">
                  {completedCount} of {tasks.length} cleared
                </span>
              </div>

              {tasks.map((task) => (
                <button
                  key={task.id}
                  type="button"
                  role="checkbox"
                  aria-checked={task.checked}
                  onClick={() => handleToggleTask(task.id)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-white/[0.07] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                        task.checked
                          ? 'bg-white/[0.24] border-white/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]'
                          : 'bg-white/[0.06] border-white/25'
                      }`}
                    >
                      <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none" aria-hidden="true">
                        <motion.path
                          d="M3.5 8.5L6.5 11.5L12.5 4.5"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={false}
                          animate={{ pathLength: task.checked ? 1 : 0, opacity: task.checked ? 1 : 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </svg>
                    </span>
                    <span
                      className={`text-sm font-medium transition-colors ${
                        task.checked ? 'text-zinc-200' : 'text-white'
                      }`}
                    >
                      {task.title}
                    </span>
                  </span>
                  <span className="text-xs text-zinc-300/80 tabular-nums">{task.eta}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Deliverable Cards (TranslateY -4px Hover Lift) or Shimmer Gradient Skeletons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {isLoadingSkeleton
              ? [1, 2, 3].map((slot) => (
                  <div
                    key={slot}
                    aria-label="Loading queue card"
                    className="glass-inset rounded-2xl p-5 space-y-3"
                  >
                    <div className="h-3.5 w-24 rounded-md skeleton-shimmer" />
                    <div className="h-5 w-44 rounded-md skeleton-shimmer" />
                    <div className="flex justify-between pt-2">
                      <div className="h-3.5 w-20 rounded-md skeleton-shimmer" />
                      <div className="h-3.5 w-16 rounded-md skeleton-shimmer" />
                    </div>
                  </div>
                ))
              : QUEUE_CARDS.map((card) => (
                  <div
                    key={card.id}
                    className="glass-inset rounded-2xl p-5 transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-white/30 hover:bg-white/[0.08]"
                  >
                    <div className="text-xs text-zinc-300/80">{card.client}</div>
                    <div className="mt-1 text-base font-semibold text-white">{card.project}</div>
                    <div className="mt-4 flex items-center justify-between text-xs border-t border-white/12 pt-3">
                      <span className="text-violet-200 font-medium">{card.stage}</span>
                      <span className="text-zinc-300/80 tabular-nums">{card.turnaround}</span>
                    </div>
                  </div>
                ))}
          </div>
        </div>
      </div>
    </section>
  );
}

import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Cpu,
  History,
  Sparkles,
  Undo2,
  Redo2,
  ArrowRight,
  Code,
  Database,
  Search,
  Filter,
  Keyboard,
  Columns,
  Plus,
  Play,
  ArrowDown,
  Lock,
  Eye,
  Settings,
  User,
  LayoutDashboard,
  KanbanSquare,
  Check,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Button } from '../../components/ui/button';
import { useUserStore } from '../../store/userStore';
import { useUIStore } from '../../store/uiStore';
import logoImage from '../../assets/logo.png';

export function LandingPage() {
  const { currentUser } = useUserStore();
  const { setUpgradeModalOpen, setUpgradeTargetTier, setAuthRequiredModalOpen } = useUIStore();

  const handleUpgradeClick = (tier) => {
    if (!currentUser) {
      setAuthRequiredModalOpen(true);
      return;
    }
    setUpgradeTargetTier(tier);
    setUpgradeModalOpen(true);
  };

  // --- Animation Variants (Optimised 150-250ms duration) ---
  const fadeUp = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  // --- Interactive Command Pattern Simulator State ---
  const [simulatorStep, setSimulatorStep] = useState(0); // 0: Idle, 1: Moved to In Progress, 2: Undone
  const [simulatorLogs, setSimulatorLogs] = useState([
    { id: 1, text: 'Engine initialized at step -1', type: 'system' }
  ]);

  const handleMoveCardClick = () => {
    if (simulatorStep === 0 || simulatorStep === 2) {
      setSimulatorStep(1);
      setSimulatorLogs(prev => [
        ...prev,
        { id: Date.now(), text: 'COMMAND EXECUTED: MoveCard("card-1", "backlog", "in-progress")', type: 'execute' },
        { id: Date.now() + 1, text: 'timeline cursor advanced to 0', type: 'system' }
      ]);
    }
  };

  const handleUndoCardClick = () => {
    if (simulatorStep === 1) {
      setSimulatorStep(2);
      setSimulatorLogs(prev => [
        ...prev,
        { id: Date.now(), text: 'COMMAND UNDONE: MoveCard("card-1", "backlog", "in-progress")', type: 'undo' },
        { id: Date.now() + 1, text: 'timeline cursor reverted to -1', type: 'system' }
      ]);
    }
  };

  const handleResetSimulator = () => {
    setSimulatorStep(0);
    setSimulatorLogs([
      { id: Date.now(), text: 'Engine reset. Current board state loaded.', type: 'system' }
    ]);
  };

  // --- Interactive Timeline Scrubber State ---
  const [timelineIndex, setTimelineIndex] = useState(3);
  const timelineEvents = [
    { title: 'Base State', desc: 'Initialize empty roadmap board', log: 'Board loaded with 0 columns' },
    { title: 'Add Column', desc: 'Create column: "In Progress"', log: 'CREATE_COLUMN: id="in-progress", index=0' },
    { title: 'Add Task', desc: 'Create card: "Integrate Zustand"', log: 'ADD_CARD: id="card-101", col="in-progress"' },
    { title: 'Move Task', desc: 'Drag card to "Done" column', log: 'MOVE_CARD: id="card-101", from="in-progress", to="done"' }
  ];

  // Board states based on timelineIndex
  const getTimelineBoardState = (index) => {
    switch (index) {
      case 0:
        return { columns: [] };
      case 1:
        return {
          columns: [
            { id: 'in-progress', title: 'In Progress', cards: [] }
          ]
        };
      case 2:
        return {
          columns: [
            { id: 'in-progress', title: 'In Progress', cards: [{ id: 'card-101', title: 'Integrate Zustand', priority: 'high', tags: ['state'] }] }
          ]
        };
      case 3:
      default:
        return {
          columns: [
            { id: 'in-progress', title: 'In Progress', cards: [] },
            { id: 'done', title: 'Done', cards: [{ id: 'card-101', title: 'Integrate Zustand', priority: 'high', tags: ['state'] }] }
          ]
        };
    }
  };

  const timelineBoard = getTimelineBoardState(timelineIndex);

  return (
    <div className="flex flex-col items-center bg-fs-canvas overflow-x-hidden selection:bg-fs-iris-400/20 selection:text-fs-iris-600">
      
      {/* 1. HERO SECTION */}
      <section className="w-full pt-24 lg:pt-32 pb-16 lg:pb-24 px-6 relative border-b border-[#1A1A1A] overflow-hidden">
        {/* Subtle grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#14b8a605_1px,transparent_1px),linear-gradient(to_bottom,#14b8a605_1px,transparent_1px)] bg-[size:4rem_4rem] -z-10" />

        <div className="container mx-auto max-w-7xl flex flex-col lg:flex-row gap-12 lg:gap-8 items-center">
          
          {/* Left Side: Headline & Copy */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
            className="lg:w-[45%] w-full max-w-[600px] space-y-6 text-left"
          >
            <motion.h1 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-tight">
              FlowState
              <span className="block text-[#A1A1AA] text-3xl md:text-4xl lg:text-5xl mt-2 font-medium">
                A Kanban board with <br className="hidden sm:inline" />
                <span className="text-[#14B8A6] font-semibold">time-travel history.</span>
              </span>
            </motion.h1>

            <motion.p variants={fadeUp} className="text-base md:text-lg text-[#A1A1AA] leading-relaxed">
              Move tasks, track every change, undo complex workflows, and navigate board history through a command-driven timeline engine.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-wrap items-center gap-4">
              <Button size="lg" asChild className="bg-[#14B8A6] hover:bg-[#14B8A6]/90 text-[#050505] font-semibold tracking-wide">
                <Link to="/app/board">Open App</Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="border-[#1A1A1A] text-white hover:bg-white/5 hover:text-white bg-transparent">
                <a href="https://github.com/prathameshmore07/flowstate" target="_blank" rel="noopener noreferrer">
                  View Source
                </a>
              </Button>
            </motion.div>

          </motion.div>

          {/* Right Side: Realistic Browser Mockup */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.1 }}
            className="lg:w-[55%] w-full max-w-[700px] mx-auto relative"
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] bg-[#14B8A6]/10 rounded-full blur-[100px] -z-10 pointer-events-none" />
            
            <div className="rounded-2xl border border-[#1A1A1A] bg-[#0D0D0D] p-2 shadow-2xl shadow-[#14B8A6]/10 relative overflow-hidden backdrop-blur-sm group">
              <div className="absolute inset-0 bg-gradient-to-tr from-[#14B8A6]/5 via-transparent to-transparent opacity-60 pointer-events-none" />
              
              {/* Browser Window Frame */}
              <div className="rounded-[10px] overflow-hidden border border-[#1A1A1A] bg-[#050505] flex flex-col h-[400px]">
                {/* Browser Title Bar */}
                <div className="h-11 border-b border-[#1A1A1A] flex items-center px-4 justify-between bg-[#0D0D0D]/60 select-none">
                  <div className="flex items-center space-x-1.5">
                    <div className="w-3 h-3 rounded-full bg-[#1A1A1A]" />
                    <div className="w-3 h-3 rounded-full bg-[#1A1A1A]" />
                    <div className="w-3 h-3 rounded-full bg-[#1A1A1A]" />
                  </div>
                  <div className="flex items-center justify-center">
                    <span className="text-[12px] text-[#A1A1AA] font-medium tracking-wide">FlowState Workspace</span>
                  </div>
                  <div className="w-12" />
                </div>

                {/* Simulated App Workspace */}
                <div className="flex-1 flex overflow-hidden">
                  
                  {/* Main Content */}
                  <div className="flex-1 flex flex-col bg-[#050505]">
                    {/* Simulated Toolbar */}
                    <div className="h-14 border-b border-[#1A1A1A] flex items-center px-4 justify-between bg-[#0D0D0D]">
                      <div className="flex items-center gap-3">
                        <img src={logoImage} alt="" className="w-5 h-5 rounded" />
                        <span className="text-[12px] font-semibold text-[#A1A1AA] hidden sm:block tracking-wide">FlowState Time-Travel Workspace</span>
                      </div>
                      <div className="flex flex-1 items-center justify-center">
                        <div className="text-[13px] font-bold text-white px-3 py-1 rounded-md hover:bg-white/5 border border-transparent hover:border-[#1A1A1A] cursor-pointer transition-all">
                          Sprint Planning
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex -space-x-1.5 hidden sm:flex">
                          <div className="w-6 h-6 rounded-full bg-fs-iris-400 border border-[#0D0D0D]" />
                          <div className="w-6 h-6 rounded-full bg-orange-400 border border-[#0D0D0D]" />
                        </div>
                        <div className="w-px h-4 bg-[#1A1A1A] hidden sm:block" />
                        <div className="w-6 h-6 rounded bg-[#1A1A1A] flex items-center justify-center text-[#A1A1AA]">
                          <Search className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    </div>
                    {/* Timeline Toolbar Mock */}
                    <div className="h-10 border-b border-[#1A1A1A] flex items-center px-4 justify-between bg-[#050505]">
                      <div className="flex items-center rounded-md border border-[#1A1A1A] overflow-hidden shrink-0 h-6">
                        <div className="flex items-center gap-1.5 px-2.5 h-full text-[10px] font-semibold text-[#A1A1AA] border-r border-[#1A1A1A]">
                          <ChevronLeft className="w-3 h-3" />
                          <span>Undo</span>
                        </div>
                        <div className="flex items-center gap-1.5 px-2.5 h-full text-[10px] font-semibold text-[#A1A1AA]">
                          <span>Redo</span>
                          <ChevronRight className="w-3 h-3" />
                        </div>
                      </div>
                      
                      <div className="flex items-center truncate flex-1 justify-center px-4">
                        <span className="text-[11px] font-medium text-white truncate hidden sm:block">
                          Move Card "Design new user onboarding flow"
                        </span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="text-[9px] font-bold text-[#A1A1AA] uppercase tracking-widest hidden md:block">
                          12 OF 24 ACTIONS
                        </span>
                        <div className="w-20 h-1.5 bg-[#1A1A1A] rounded-lg overflow-hidden relative">
                           <div className="absolute left-0 top-0 bottom-0 w-1/2 bg-[#14B8A6]" />
                           <div className="absolute left-1/2 top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#14B8A6] border border-[#050505]" />
                        </div>
                      </div>
                    </div>

                    {/* Board */}
                    <div className="flex-1 p-4 grid grid-cols-2 md:grid-cols-3 gap-4 overflow-hidden">
                      {/* Col 1 */}
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-orange-500/50 border border-orange-500" />
                            <span className="text-[11px] font-semibold text-white">To Do</span>
                          </div>
                          <span className="text-[10px] text-[#A1A1AA]">2</span>
                        </div>
                        <div className="bg-[#0D0D0D] border border-[#1A1A1A] rounded-lg p-3 shadow-sm flex flex-col gap-2">
                          <div className="flex items-start justify-between">
                            <span className="text-[9px] font-mono text-orange-400 bg-orange-500/10 px-1.5 py-0.5 rounded border border-orange-500/20">Urgent</span>
                            <div className="w-4 h-4 rounded-full bg-fs-iris-400" />
                          </div>
                          <p className="text-[12px] font-medium text-white leading-tight">Design new user onboarding flow</p>
                          <div className="flex items-center gap-2 text-[10px] text-[#A1A1AA]">
                            <span className="flex items-center gap-1"><Check className="w-3 h-3" /> 0/3</span>
                          </div>
                        </div>
                      </div>

                      {/* Col 2 */}
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-[#14B8A6]/50 border border-[#14B8A6]" />
                            <span className="text-[11px] font-semibold text-white">In Progress</span>
                          </div>
                          <span className="text-[10px] text-[#A1A1AA]">1</span>
                        </div>
                        <div className="bg-[#0D0D0D] border border-[#1A1A1A] border-l-2 border-l-[#14B8A6] rounded-lg p-3 shadow-sm flex flex-col gap-2">
                          <div className="flex items-start justify-between">
                            <span className="text-[9px] font-mono text-blue-400 bg-blue-500/10 px-1.5 py-0.5 rounded border border-blue-500/20">Feature</span>
                            <div className="w-4 h-4 rounded-full bg-blue-400" />
                          </div>
                          <p className="text-[12px] font-medium text-white leading-tight">Implement real-time cursors</p>
                          <div className="flex items-center gap-2 text-[10px] text-[#A1A1AA]">
                            <span className="flex items-center gap-1"><Check className="w-3 h-3 text-[#14B8A6]" /> 2/4</span>
                          </div>
                        </div>
                      </div>

                      {/* Col 3 */}
                      <div className="flex flex-col gap-3 opacity-60 hidden md:flex">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full bg-green-500/50 border border-green-500" />
                            <span className="text-[11px] font-semibold text-white">Done</span>
                          </div>
                          <span className="text-[10px] text-[#A1A1AA]">1</span>
                        </div>
                        <div className="bg-[#050505] border border-[#1A1A1A] rounded-lg p-3">
                          <p className="text-[12px] font-medium text-[#A1A1AA] line-through leading-tight">Setup WebSockets</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
          
        </div>
      </section>

      {/* 2. WHY FLOWSTATE IS DIFFERENT */}
      <section className="w-full py-20 px-6 border-b border-[#1A1A1A]" id="different">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Why FlowState is different
            </h2>
            <p className="text-[#A1A1AA] text-base md:text-lg max-w-xl mx-auto">
              We ditched generic templates to build a pure state-driven timeline engine designed around architectural transparency.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Card 1 */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#0D0D0D] p-6 space-y-4 hover:border-[#14B8A6]/40 transition-colors">
              <div className="w-10 h-10 rounded bg-[#14B8A6]/10 flex items-center justify-center text-[#14B8A6]">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">Command Pattern</h3>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">
                Every action becomes a reversible command with execute and undo operations. The state does not mutate directly, assuring record integrity.
              </p>
            </div>

            {/* Card 2 */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#0D0D0D] p-6 space-y-4 hover:border-[#14B8A6]/40 transition-colors">
              <div className="w-10 h-10 rounded bg-[#14B8A6]/10 flex items-center justify-center text-[#14B8A6]">
                <History className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">Time Travel Timeline</h3>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">
                Move backward and forward through board history instantly. Re-evaluate snapshots or step single indexes to review project progress.
              </p>
            </div>

            {/* Card 3 */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#0D0D0D] p-6 space-y-4 hover:border-[#14B8A6]/40 transition-colors">
              <div className="w-10 h-10 rounded bg-[#14B8A6]/10 flex items-center justify-center text-[#14B8A6]">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">Macro Operations</h3>
              <p className="text-sm text-[#A1A1AA] leading-relaxed">
                Bundle multiple changes into a single undoable action. Clear board layouts or mass delete components without cluttering history stacks.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE SIMULATION DEMO */}
      <section className="w-full py-20 px-6 border-b border-[#1A1A1A] bg-[#0D0D0D]/10">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-12 space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Command Execution Sandbox
            </h2>
            <p className="text-[#A1A1AA] text-base max-w-xl mx-auto">
              Simulate standard user interaction. Experience how FlowState processes board events through the history stack engine in real time.
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-stretch">
            
            {/* Left Col: The Board Sandbox */}
            <div className="md:col-span-7 rounded-xl border border-[#1A1A1A] bg-[#0D0D0D] p-6 flex flex-col justify-between h-[360px]">
              
              {/* Columns container */}
              <div className="grid grid-cols-2 gap-4 flex-1">
                {/* Backlog Column */}
                <div className="bg-[#050505] rounded-lg p-3 border border-[#1A1A1A] flex flex-col gap-3">
                  <div className="flex justify-between items-center text-[11px] font-mono font-bold text-[#A1A1AA] tracking-wider border-b border-[#1A1A1A] pb-1.5">
                    <span>Backlog</span>
                    <span>{(simulatorStep === 0 || simulatorStep === 2) ? 1 : 0}</span>
                  </div>
                  
                  <AnimatePresence mode="popLayout">
                    {(simulatorStep === 0 || simulatorStep === 2) && (
                      <motion.div
                        layoutId="demo-card-1"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="bg-[#0D0D0D] border border-[#1A1A1A] rounded p-3 text-xs font-mono space-y-1.5 shadow-md border-l-2 border-l-[#14B8A6] cursor-default select-none"
                      >
                        <div className="text-[9px] uppercase tracking-wider font-bold text-[#14B8A6]">Refactor</div>
                        <p className="font-semibold text-white">Refactor History Engine</p>
                        <p className="text-[10px] text-[#A1A1AA]">Clean snapshot index logic</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Sprint Column */}
                <div className="bg-[#050505] rounded-lg p-3 border border-[#1A1A1A] flex flex-col gap-3">
                  <div className="flex justify-between items-center text-[11px] font-mono font-bold text-[#A1A1AA] tracking-wider border-b border-[#1A1A1A] pb-1.5">
                    <span>Sprint</span>
                    <span>{simulatorStep === 1 ? 1 : 0}</span>
                  </div>

                  <AnimatePresence mode="popLayout">
                    {simulatorStep === 1 && (
                      <motion.div
                        layoutId="demo-card-1"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="bg-[#0D0D0D] border border-[#1A1A1A] rounded p-3 text-xs font-mono space-y-1.5 shadow-md border-l-2 border-l-amber-500 cursor-default select-none"
                      >
                        <div className="text-[9px] uppercase tracking-wider font-bold text-amber-500">Refactor</div>
                        <p className="font-semibold text-white">Refactor History Engine</p>
                        <p className="text-[10px] text-[#A1A1AA]">Clean snapshot index logic</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Actions toolbar */}
              <div className="flex items-center gap-3 pt-4 border-t border-[#1A1A1A]/80">
                <Button
                  onClick={handleMoveCardClick}
                  disabled={simulatorStep === 1}
                  className="bg-[#14B8A6] hover:bg-[#14B8A6]/90 text-[#050505] text-xs font-semibold h-9"
                >
                  <Play className="w-3.5 h-3.5 mr-1.5" /> Move Card
                </Button>
                <button
                  onClick={handleUndoCardClick}
                  disabled={simulatorStep !== 1}
                  className="px-3 h-9 rounded text-xs font-semibold border border-[#1A1A1A] text-white hover:bg-white/5 transition-colors disabled:opacity-40 disabled:hover:bg-transparent flex items-center gap-1.5"
                >
                  <Undo2 className="w-3.5 h-3.5" /> Undo Action
                </button>
                <button
                  onClick={handleResetSimulator}
                  className="ml-auto text-xs text-[#A1A1AA] hover:text-white transition-colors"
                >
                  Reset Board
                </button>
              </div>

            </div>

            {/* Right Col: Console Output */}
            <div className="md:col-span-5 rounded-xl border border-[#1A1A1A] bg-[#050505] p-5 flex flex-col h-[360px] overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3 mb-3 text-xs font-mono uppercase tracking-wider text-[#A1A1AA]">
                <span>Engine Registry</span>
                <span className="text-[10px] text-[#14B8A6]">v1.0.0</span>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-2.5 font-mono text-[11px] leading-relaxed scrollbar-none pr-1">
                {simulatorLogs.map((log) => (
                  <div
                    key={log.id}
                    className={`border-l-2 pl-2.5 py-0.5 ${
                      log.type === 'execute'
                        ? 'border-emerald-500 text-emerald-400'
                        : log.type === 'undo'
                        ? 'border-amber-500 text-amber-400'
                        : 'border-[#1A1A1A] text-[#A1A1AA]'
                    }`}
                  >
                    {log.text}
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 4. TIMELINE FEATURE SECTION */}
      <section className="w-full py-20 px-6 border-b border-[#1A1A1A]" id="timeline">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-14 space-y-4">
            <div className="inline-block text-xs font-mono uppercase tracking-widest text-[#14B8A6]">Visual Seek Engine</div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Navigate project history visually
            </h2>
            <p className="text-[#A1A1AA] text-base md:text-lg max-w-xl mx-auto">
              Users can scrub backward and forward through board history and instantly restore previous states. Try seeking different timeline indices below.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch max-w-5xl mx-auto">
            
            {/* Left Col: Interactive Timeline controller & list */}
            <div className="lg:col-span-5 rounded-xl border border-[#1A1A1A] bg-[#0D0D0D] p-6 flex flex-col justify-between space-y-6">
              
              <div className="space-y-4">
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider border-b border-[#1A1A1A] pb-2">Timeline Slider</h3>
                <div className="space-y-2 py-4">
                  <input
                    type="range"
                    min="0"
                    max="3"
                    value={timelineIndex}
                    onChange={(e) => setTimelineIndex(Number(e.target.value))}
                    className="w-full h-1 bg-[#1A1A1A] rounded-lg appearance-none cursor-pointer accent-[#14B8A6]"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-[#A1A1AA] pt-1">
                    <span>INDEX -1 (BASE)</span>
                    <span>INDEX 3 (LATEST)</span>
                  </div>
                </div>
              </div>

              {/* Steps List */}
              <div className="flex-1 space-y-3 pt-2">
                {timelineEvents.map((ev, i) => (
                  <div
                    key={i}
                    onClick={() => setTimelineIndex(i)}
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                      timelineIndex === i
                        ? 'bg-[#14B8A6]/10 border-[#14B8A6]/40 text-white'
                        : 'bg-[#050505]/40 border-[#1A1A1A] text-[#A1A1AA] hover:border-[#1D1D1D] hover:bg-[#050505]'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] font-semibold ${
                      timelineIndex === i ? 'bg-[#14B8A6] text-black' : 'bg-[#1A1A1A] text-[#A1A1AA]'
                    }`}>
                      {i - 1 === -1 ? 'B' : i - 1}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">{ev.title}</h4>
                      <p className="text-[11px] text-[#A1A1AA]">{ev.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

            </div>

            {/* Right Col: Board Preview Window */}
            <div className="lg:col-span-7 rounded-xl border border-[#1A1A1A] bg-[#050505] p-6 flex flex-col justify-between">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-[#1A1A1A] pb-3.5 mb-4 select-none">
                <div className="flex items-center space-x-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#1A1A1A]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#1A1A1A]" />
                  <div className="w-2.5 h-2.5 rounded-full bg-[#1A1A1A]" />
                </div>
                <div className="text-[11px] font-mono text-[#14B8A6] tracking-widest font-semibold uppercase">Replay Mode</div>
                <span className="text-[10px] font-mono text-[#A1A1AA] bg-[#0D0D0D] border border-[#1A1A1A] px-2 py-0.5 rounded">Cursor: {timelineIndex - 1}</span>
              </div>

              {/* Dynamic Preview Content */}
              <div className="flex-1 min-h-[200px] bg-[#0D0D0D]/30 border border-[#1A1A1A]/40 rounded-lg p-4 flex gap-4 overflow-hidden items-start">
                
                {timelineBoard.columns.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center h-full space-y-2 py-10">
                    <Database className="w-8 h-8 text-[#A1A1AA]/30" />
                    <p className="text-xs font-mono text-[#A1A1AA]">No board layout. Scrub timeline to initialize.</p>
                  </div>
                ) : (
                  timelineBoard.columns.map((col) => (
                    <div key={col.id} className="flex-1 bg-[#0D0D0D] border border-[#1A1A1A] rounded p-2.5 flex flex-col gap-2 min-h-[140px]">
                      <div className="text-[10px] font-bold text-white uppercase tracking-wider pb-1.5 border-b border-[#1A1A1A] flex justify-between">
                        <span>{col.title}</span>
                        <span className="text-[#A1A1AA]">{col.cards.length}</span>
                      </div>
                      
                      <AnimatePresence>
                        {col.cards.map((card) => (
                          <motion.div
                            key={card.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.15 }}
                            className="bg-[#050505] border border-[#1A1A1A] rounded p-2 text-[10px] font-mono border-l-2 border-l-[#14B8A6] space-y-1"
                          >
                            <p className="font-semibold text-white">{card.title}</p>
                            <div className="flex gap-1">
                              {card.tags.map(tag => (
                                <span key={tag} className="text-[8px] px-1 py-0.2 rounded bg-[#14B8A6]/10 border border-[#14B8A6]/20 text-[#14B8A6]">{tag}</span>
                              ))}
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  ))
                )}

              </div>

              {/* Dynamic Console Output for this step */}
              <div className="mt-4 p-3 bg-[#0D0D0D] border border-[#1A1A1A] rounded flex items-center justify-between font-mono text-[10px]">
                <div className="flex items-center gap-2 text-[#A1A1AA]">
                  <span className="text-[#14B8A6] font-bold">Ledger Log:</span>
                  <span>{timelineEvents[timelineIndex].log}</span>
                </div>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* 5. ARCHITECTURE SHOWCASE */}
      <section className="w-full py-20 px-6 border-b border-[#1A1A1A] bg-[#0D0D0D]/10" id="architecture">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16 space-y-4">
            <div className="inline-block text-xs font-mono uppercase tracking-widest text-[#14B8A6]">Architectural Pipeline</div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Built around state history
            </h2>
            <p className="text-[#A1A1AA] text-base md:text-lg max-w-xl mx-auto">
              Every operation flows through a structured, single-direction lifecycle pipeline that guarantees serialization and perfect playback.
            </p>
          </div>

          {/* Visual flowchart layout */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-stretch relative max-w-5xl mx-auto">
            
            {/* Step 1 */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#050505] p-5 flex flex-col justify-between group hover:border-[#14B8A6]/30 transition-colors">
              <div className="space-y-3">
                <div className="text-[10px] font-mono font-bold text-[#14B8A6]">01. TRIGGER</div>
                <h3 className="text-sm font-bold text-white">UI Action</h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  User interacts with the Kanban board: moves cards, edits tasks, creates columns, or triggers shortcuts.
                </p>
              </div>
              <div className="hidden lg:flex items-center justify-center pt-8 text-[#A1A1AA] group-hover:text-[#14B8A6] transition-colors">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="flex lg:hidden items-center justify-center pt-4 text-[#A1A1AA]">
                <ArrowDown className="w-5 h-5" />
              </div>
            </div>

            {/* Step 2 */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#050505] p-5 flex flex-col justify-between group hover:border-[#14B8A6]/30 transition-colors">
              <div className="space-y-3">
                <div className="text-[10px] font-mono font-bold text-[#14B8A6]">02. INSTANTIATE</div>
                <h3 className="text-sm font-bold text-white">Command Pattern</h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  An isolated runtime command class is initialized containing precise payload states, along with pure `execute()` and `undo()` actions.
                </p>
              </div>
              <div className="hidden lg:flex items-center justify-center pt-8 text-[#A1A1AA] group-hover:text-[#14B8A6] transition-colors">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="flex lg:hidden items-center justify-center pt-4 text-[#A1A1AA]">
                <ArrowDown className="w-5 h-5" />
              </div>
            </div>

            {/* Step 3 */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#050505] p-5 flex flex-col justify-between group hover:border-[#14B8A6]/30 transition-colors">
              <div className="space-y-3">
                <div className="text-[10px] font-mono font-bold text-[#14B8A6]">03. REGISTER</div>
                <h3 className="text-sm font-bold text-white">History Stack</h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  The command is recorded inside an memory registry, generating a serializable descriptor mapping keys to values.
                </p>
              </div>
              <div className="hidden lg:flex items-center justify-center pt-8 text-[#A1A1AA] group-hover:text-[#14B8A6] transition-colors">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="flex lg:hidden items-center justify-center pt-4 text-[#A1A1AA]">
                <ArrowDown className="w-5 h-5" />
              </div>
            </div>

            {/* Step 4 */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#050505] p-5 flex flex-col justify-between group hover:border-[#14B8A6]/30 transition-colors">
              <div className="space-y-3">
                <div className="text-[10px] font-mono font-bold text-[#14B8A6]">04. UPDATE</div>
                <h3 className="text-sm font-bold text-white">Timeline Index</h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  The cursor index advances. Historical actions above the current index are pruned. Persistent configurations sync locally.
                </p>
              </div>
              <div className="hidden lg:flex items-center justify-center pt-8 text-[#A1A1AA] group-hover:text-[#14B8A6] transition-colors">
                <ArrowRight className="w-5 h-5" />
              </div>
              <div className="flex lg:hidden items-center justify-center pt-4 text-[#A1A1AA]">
                <ArrowDown className="w-5 h-5" />
              </div>
            </div>

            {/* Step 5 */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#050505] p-5 flex flex-col justify-between hover:border-[#14B8A6]/30 transition-colors">
              <div className="space-y-3">
                <div className="text-[10px] font-mono font-bold text-[#14B8A6]">05. COMMIT</div>
                <h3 className="text-sm font-bold text-white">Board State</h3>
                <p className="text-xs text-[#A1A1AA] leading-relaxed">
                  The modified board state commits to the Zustand store. React renders UI changes instantly via selectors.
                </p>
              </div>
              <div className="h-5 hidden lg:block" />
            </div>

          </div>
        </div>
      </section>

      {/* 6. KEYBOARD SHORTCUTS */}
      <section className="w-full py-16 px-6 border-b border-[#1A1A1A]">
        <div className="container mx-auto max-w-7xl">
          <div className="max-w-3xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8 rounded-2xl border border-[#1A1A1A] bg-[#0D0D0D] p-8">
            <div className="space-y-2 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2 text-xs font-mono text-[#14B8A6]">
                <Keyboard className="w-4 h-4" /> Keyboard Ergonomics
              </div>
              <h3 className="text-xl font-bold text-white">Interact with board history quickly</h3>
              <p className="text-sm text-[#A1A1AA] max-w-md">
                Standard command patterns map perfectly to quick keyboard gestures for supercharged workspace navigation.
              </p>
            </div>
            <div className="flex gap-4">
              {/* Shortcut Card 1 */}
              <div className="flex flex-col items-center p-3 rounded-lg border border-[#1A1A1A] bg-[#050505] w-28 text-center select-none shadow-lg">
                <div className="flex gap-1 mb-2">
                  <kbd className="px-2 py-1 bg-[#1A1A1A] border border-[#2D2D2D] rounded text-[11px] font-bold text-white font-mono shadow-[0_2px_0_#000]">Ctrl</kbd>
                  <span className="text-[#A1A1AA] font-mono text-xs">+</span>
                  <kbd className="px-2.5 py-1 bg-[#1A1A1A] border border-[#2D2D2D] rounded text-[11px] font-bold text-white font-mono shadow-[0_2px_0_#000]">Z</kbd>
                </div>
                <span className="text-[10px] font-mono text-[#A1A1AA] uppercase tracking-wider">Undo last</span>
              </div>

              {/* Shortcut Card 2 */}
              <div className="flex flex-col items-center p-3 rounded-lg border border-[#1A1A1A] bg-[#050505] w-28 text-center select-none shadow-lg">
                <div className="flex gap-1 mb-2">
                  <kbd className="px-2 py-1 bg-[#1A1A1A] border border-[#2D2D2D] rounded text-[11px] font-bold text-white font-mono shadow-[0_2px_0_#000]">Ctrl</kbd>
                  <span className="text-[#A1A1AA] font-mono text-xs">+</span>
                  <kbd className="px-2.5 py-1 bg-[#1A1A1A] border border-[#2D2D2D] rounded text-[11px] font-bold text-white font-mono shadow-[0_2px_0_#000]">Y</kbd>
                </div>
                <span className="text-[10px] font-mono text-[#A1A1AA] uppercase tracking-wider">Redo last</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. REAL FEATURE GRID */}
      <section className="w-full py-20 px-6 border-b border-[#1A1A1A]" id="features">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16 space-y-4">
            <div className="inline-block text-xs font-mono uppercase tracking-widest text-[#14B8A6]">Feature Index</div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Engineered for speed and safety
            </h2>
            <p className="text-[#A1A1AA] text-base max-w-xl mx-auto">
              FlowState leverages optimized browser capabilities to present high fidelity productivity tooling without backend latency.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
            
            {/* Feature 1 */}
            <div className="rounded-lg border border-[#1A1A1A] bg-[#0D0D0D] p-5 space-y-3 hover:border-zinc-800 transition-colors">
              <Plus className="w-4 h-4 text-[#14B8A6]" />
              <h4 className="text-sm font-semibold text-white">Create Tasks</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Add item nodes containing titles, tags, descriptions and specific index priority tags.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="rounded-lg border border-[#1A1A1A] bg-[#0D0D0D] p-5 space-y-3 hover:border-zinc-800 transition-colors">
              <Code className="w-4 h-4 text-[#14B8A6]" />
              <h4 className="text-sm font-semibold text-white">Edit Tasks</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Refine titles, override detailed summaries, and adjust active classifications instantly.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="rounded-lg border border-[#1A1A1A] bg-[#0D0D0D] p-5 space-y-3 hover:border-zinc-800 transition-colors">
              <Layers className="w-4 h-4 text-[#14B8A6]" />
              <h4 className="text-sm font-semibold text-white">Drag and Drop</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Perform smooth pointer tracking drags utilizing optimized `dnd-kit` React physics.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="rounded-lg border border-[#1A1A1A] bg-[#0D0D0D] p-5 space-y-3 hover:border-zinc-800 transition-colors">
              <Columns className="w-4 h-4 text-[#14B8A6]" />
              <h4 className="text-sm font-semibold text-white">Column Management</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Arrange project pipelines. Create, delete, or archive columns to map custom flows.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="rounded-lg border border-[#1A1A1A] bg-[#0D0D0D] p-5 space-y-3 hover:border-zinc-800 transition-colors">
              <Database className="w-4 h-4 text-[#14B8A6]" />
              <h4 className="text-sm font-semibold text-white">History Tracking</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Retain complete chronologies inside index maps, capturing atomic snapshots of all events.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="rounded-lg border border-[#1A1A1A] bg-[#0D0D0D] p-5 space-y-3 hover:border-zinc-800 transition-colors">
              <History className="w-4 h-4 text-[#14B8A6]" />
              <h4 className="text-sm font-semibold text-white">Timeline Navigation</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Scrub board index points visually to view chronological state evolutions.
              </p>
            </div>

            {/* Feature 7 */}
            <div className="rounded-lg border border-[#1A1A1A] bg-[#0D0D0D] p-5 space-y-3 hover:border-zinc-800 transition-colors">
              <Undo2 className="w-4 h-4 text-[#14B8A6]" />
              <h4 className="text-sm font-semibold text-white">Undo / Redo</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Revert or replay actions immediately using structural snapshot pointer adjustments.
              </p>
            </div>

            {/* Feature 8 */}
            <div className="rounded-lg border border-[#1A1A1A] bg-[#0D0D0D] p-5 space-y-3 hover:border-zinc-800 transition-colors">
              <Sparkles className="w-4 h-4 text-[#14B8A6]" />
              <h4 className="text-sm font-semibold text-white">Macro Commands</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Combine sequences of changes into simple singular actions that undo in one transaction.
              </p>
            </div>

            {/* Feature 9 */}
            <div className="rounded-lg border border-[#1A1A1A] bg-[#0D0D0D] p-5 space-y-3 hover:border-zinc-800 transition-colors">
              <Lock className="w-4 h-4 text-[#14B8A6]" />
              <h4 className="text-sm font-semibold text-white">Local Persistence</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Sync serializable command descriptors automatically to LocalStorage on modification.
              </p>
            </div>

            {/* Feature 10 */}
            <div className="rounded-lg border border-[#1A1A1A] bg-[#0D0D0D] p-5 space-y-3 hover:border-zinc-800 transition-colors">
              <Search className="w-4 h-4 text-[#14B8A6]" />
              <h4 className="text-sm font-semibold text-white">Search & Filters</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Query board components by textual substrings, tags, or priorities with minimal latency.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 8. TECHNOLOGY STACK BADGES */}
      <section className="w-full py-16 px-6 border-b border-[#1A1A1A] bg-[#0D0D0D]/10">
        <div className="container mx-auto max-w-7xl text-center space-y-6">
          <span className="text-[11px] font-mono text-[#14B8A6] uppercase tracking-widest font-bold">The Stack</span>
          <h3 className="text-2xl font-bold text-white">Engineered with modern frontend components</h3>
          
          <div className="flex flex-wrap justify-center gap-3.5 max-w-3xl mx-auto pt-2">
            {[
              { name: 'React 18', role: 'UI Foundation' },
              { name: 'Zustand', role: 'State Management' },
              { name: 'dnd-kit', role: 'Drag & Drop Engine' },
              { name: 'Framer Motion', role: 'Fluid Layouts' },
              { name: 'Tailwind CSS', role: 'Utility Styling' },
              { name: 'Shadcn/UI', role: 'Component Blocks' },
              { name: 'LocalStorage', role: 'Persistence Layer' }
            ].map((tech) => (
              <div
                key={tech.name}
                className="px-4 py-3 rounded-lg border border-[#1A1A1A] bg-[#0D0D0D] flex flex-col items-center justify-center min-w-[130px] shadow-sm hover:border-[#14B8A6]/30 transition-colors cursor-default select-none"
              >
                <span className="text-xs font-bold text-white">{tech.name}</span>
                <span className="text-[9px] text-[#A1A1AA] font-mono mt-1">{tech.role}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8.5. PRICING PLANS SECTION */}
      <section className="w-full py-20 px-6 border-b border-[#1A1A1A]" id="pricing">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16 space-y-4">
            <div className="inline-block text-xs font-mono uppercase tracking-widest text-[#14B8A6]">Flexible Tiers</div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Pricing plans for every workflow
            </h2>
            <p className="text-[#A1A1AA] text-base max-w-xl mx-auto">
              Get started for free or upgrade to unlock advanced history control, themes, filters, and full workspace exports.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-stretch">
            {/* Free Plan */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#0D0D0D] p-6 flex flex-col justify-between hover:border-[#1A1A1A]/80 transition-all duration-200 relative">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Free</h3>
                  <p className="text-xs text-[#A1A1AA] mt-1.5 min-h-[32px]">Perfect for single project tracking and personal use.</p>
                </div>
                <div className="flex items-baseline gap-1 font-mono">
                  <span className="text-3xl font-bold text-white">₹0</span>
                  <span className="text-xs text-zinc-500">/forever</span>
                </div>
                <div className="h-px bg-[#1A1A1A]" />
                <ul className="space-y-2.5 text-xs text-[#A1A1AA]">
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#14B8A6]" />
                    <span>1 Workspace Board</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#14B8A6]" />
                    <span>Standard Kanban view</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#14B8A6]" />
                    <span>Dynamic Undo/Redo</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#14B8A6]" />
                    <span>Local browser persistence</span>
                  </li>
                  <li className="flex items-center gap-2 text-zinc-650 italic">
                    <Lock className="h-3 w-3 text-zinc-600" />
                    <span>Locked priority filters</span>
                  </li>
                  <li className="flex items-center gap-2 text-zinc-650 italic">
                    <Lock className="h-3 w-3 text-zinc-600" />
                    <span>Locked theme settings</span>
                  </li>
                </ul>
              </div>
              <div className="pt-6 mt-8">
                {!currentUser ? (
                  <Button asChild className="w-full bg-zinc-900 border border-[#1A1A1A] text-white hover:bg-zinc-800 text-xs font-semibold h-9 rounded-lg">
                    <Link to="/auth/signup">Get Started Free</Link>
                  </Button>
                ) : currentUser.plan === 'FREE' ? (
                  <Button disabled className="w-full bg-fs-elevated border border-fs-border-mid text-fs-text-3 font-semibold h-9 rounded-lg cursor-not-allowed">
                    Current Plan ✓
                  </Button>
                ) : (
                  <Button disabled className="w-full bg-fs-elevated border border-fs-border-mid text-fs-text-3 font-semibold h-9 rounded-lg opacity-50 cursor-not-allowed">
                    Lower Tier
                  </Button>
                )}
              </div>
            </div>

            {/* Premium Plan */}
            <div className="rounded-xl border border-[#14B8A6] bg-[#0D0D0D] p-6 flex flex-col justify-between shadow-[0_0_20px_rgba(20,184,166,0.08)] transition-all duration-200 relative">
              <div className="absolute top-0 right-0 bg-gradient-to-l from-[#14B8A6] to-[#0D9488] text-black font-mono font-bold text-[9px] uppercase tracking-widest px-3 py-1 rounded-bl-lg">
                Recommended
              </div>
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Premium</h3>
                  <p className="text-xs text-[#A1A1AA] mt-1.5 min-h-[32px]">For power users needing multiple boards and custom styling.</p>
                </div>
                <div className="flex items-baseline gap-1 font-mono">
                  <span className="text-3xl font-bold text-white">₹99</span>
                  <span className="text-xs text-zinc-500">/month</span>
                </div>
                <div className="h-px bg-[#1A1A1A]" />
                <ul className="space-y-2.5 text-xs text-white">
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#14B8A6]" />
                    <span>Up to 5 Workspace Boards</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#14B8A6]" />
                    <span>Priority filters unlocked</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#14B8A6]" />
                    <span>Custom themes unlocked</span>
                  </li>
                  <li className="flex items-center gap-2 text-[#A1A1AA]">
                    <Check className="h-3.5 w-3.5 text-[#14B8A6]" />
                    <span>Single undo macro groups</span>
                  </li>
                </ul>
              </div>
              <div className="pt-6 mt-8">
                {!currentUser ? (
                  <Button onClick={() => handleUpgradeClick('PREMIUM')} className="w-full bg-[#14B8A6] hover:bg-[#0D9488] text-black text-xs font-semibold h-9 rounded-lg">
                    Sign In To Upgrade
                  </Button>
                ) : currentUser.plan === 'PRO' ? (
                  <Button disabled className="w-full bg-fs-elevated border border-fs-border-mid text-fs-text-3 font-semibold h-9 rounded-lg opacity-50 cursor-not-allowed">
                    Lower Tier
                  </Button>
                ) : currentUser.plan === 'PREMIUM' ? (
                  <Button disabled className="w-full bg-fs-elevated border border-fs-border-mid text-fs-text-3 font-semibold h-9 rounded-lg cursor-not-allowed">
                    Current Plan ✓
                  </Button>
                ) : (
                  <Button onClick={() => handleUpgradeClick('PREMIUM')} className="w-full bg-[#14B8A6] hover:bg-[#0D9488] text-black text-xs font-semibold h-9 rounded-lg">
                    Upgrade to Premium
                  </Button>
                )}
              </div>
            </div>

            {/* Pro Plan */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#0D0D0D] p-6 flex flex-col justify-between hover:border-[#1A1A1A]/80 transition-all duration-200 relative">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-white">Pro</h3>
                  <p className="text-xs text-[#A1A1AA] mt-1.5 min-h-[32px]">For professionals requiring unlimited scale and backup robustness.</p>
                </div>
                <div className="flex items-baseline gap-1 font-mono">
                  <span className="text-3xl font-bold text-white">₹299</span>
                  <span className="text-xs text-zinc-500">/month</span>
                </div>
                <div className="h-px bg-[#1A1A1A]" />
                <ul className="space-y-2.5 text-xs text-[#A1A1AA]">
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#14B8A6]" />
                    <span className="text-white">Unlimited Workspace Boards</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#14B8A6]" />
                    <span>Everything in Premium</span>
                  </li>

                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#14B8A6]" />
                    <span>Advanced recovery engine</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-3.5 w-3.5 text-[#14B8A6]" />
                    <span>Priority customer simulation</span>
                  </li>
                  <li className="flex items-center gap-2 text-[#14B8A6] font-mono text-[10px]">
                    <Sparkles className="h-3.5 w-3.5 text-[#14B8A6]" />
                    <span>Unlimited Scaling</span>
                  </li>
                </ul>
              </div>
              <div className="pt-6 mt-8">
                {!currentUser ? (
                  <Button onClick={() => handleUpgradeClick('PRO')} className="w-full bg-zinc-900 border border-[#1A1A1A] text-white hover:bg-zinc-800 text-xs font-semibold h-9 rounded-lg">
                    Sign In To Upgrade
                  </Button>
                ) : currentUser.plan === 'PRO' ? (
                  <Button disabled className="w-full bg-fs-elevated border border-fs-border-mid text-fs-text-3 font-semibold h-9 rounded-lg cursor-not-allowed">
                    Current Plan ✓
                  </Button>
                ) : (
                  <Button onClick={() => handleUpgradeClick('PRO')} className="w-full bg-zinc-900 border border-[#1A1A1A] text-white hover:bg-zinc-800 text-xs font-semibold h-9 rounded-lg">
                    Upgrade to Pro
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. PROJECT SHOWCASE SECTION (HIGHLIGHTS) */}
      <section className="w-full py-20 px-6">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center mb-16 space-y-4">
            <div className="inline-block text-xs font-mono uppercase tracking-widest text-[#14B8A6]">Implementation highlights</div>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
              Project Highlights
            </h2>
            <p className="text-[#A1A1AA] text-base max-w-xl mx-auto">
              An inside look into the custom state layers and engineering structures making FlowState possible.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            
            {/* Highlight 1 */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#0D0D0D] p-6 space-y-3.5 hover:border-zinc-800 transition-colors">
              <span className="text-[10px] font-mono text-[#14B8A6] uppercase tracking-wider font-bold">State Layer</span>
              <h4 className="text-base font-semibold text-white">Command Pattern Engine</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Encapsulates all modifications inside atomic transaction command classes. Implements discrete pre-execution snapshot storage to make state undo/redo cheap and linear.
              </p>
            </div>

            {/* Highlight 2 */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#0D0D0D] p-6 space-y-3.5 hover:border-zinc-800 transition-colors">
              <span className="text-[10px] font-mono text-[#14B8A6] uppercase tracking-wider font-bold">Seeking Logic</span>
              <h4 className="text-base font-semibold text-white">Time Travel Timeline</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Seeks indices chronologically by resetting the board store state to a local base and re-evaluating serialization descriptors forward until the targets are reconstructed.
              </p>
            </div>

            {/* Highlight 3 */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#0D0D0D] p-6 space-y-3.5 hover:border-zinc-800 transition-colors">
              <span className="text-[10px] font-mono text-[#14B8A6] uppercase tracking-wider font-bold">Ledger Layer</span>
              <h4 className="text-base font-semibold text-white">History Ledger</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Maintains a strict sequential stack of user actions. Avoids storing class instances directly inside global stores to prevent React mutation leaks or memory bloat.
              </p>
            </div>

            {/* Highlight 4 */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#0D0D0D] p-6 space-y-3.5 hover:border-zinc-800 transition-colors">
              <span className="text-[10px] font-mono text-[#14B8A6] uppercase tracking-wider font-bold">Transactions</span>
              <h4 className="text-base font-semibold text-white">Macro Commands</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Aggregates separate mutations into composite transactions. Clears the workspace or drops columns without cluttering history or breaking timelines.
              </p>
            </div>

            {/* Highlight 5 */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#0D0D0D] p-6 space-y-3.5 hover:border-zinc-800 transition-colors">
              <span className="text-[10px] font-mono text-[#14B8A6] uppercase tracking-wider font-bold">Browser Sync</span>
              <h4 className="text-base font-semibold text-white font-mono">Persistent Sessions</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Tracks state changes inside LocalStorage. Automatically replays historical command maps during session mount to build full time-travel paths across windows.
              </p>
            </div>

            {/* Highlight 6 */}
            <div className="rounded-xl border border-[#1A1A1A] bg-[#0D0D0D] p-6 space-y-3.5 hover:border-zinc-800 transition-colors">
              <span className="text-[10px] font-mono text-[#14B8A6] uppercase tracking-wider font-bold">Layout Engine</span>
              <h4 className="text-base font-semibold text-white">Responsive Workspace</h4>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Fits perfectly into high-resolution layouts or small screens. Integrates with Tailwind, CSS Grid, and custom scroll locks to ensure fluid card navigation.
              </p>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}

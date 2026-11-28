import { useState } from 'react'
import {
  BadgeCheck, CircuitBoard, Cloud, Cog, Compass, Cpu, FlaskConical, LayoutDashboard,
  Network, PenTool, Puzzle, ScanEye, ShieldCheck, Wind, Workflow, type LucideIcon,
} from 'lucide-react'
import type { Step, StepIcon } from './i18n'

// One pictogram per kind of step. The texts live in i18n.ts (projects.items[].steps).
const icons: Record<StepIcon, LucideIcon> = {
  design: PenTool,
  simulation: Wind,
  board: CircuitBoard,
  firmware: Cpu,
  ai: ScanEye,
  integration: Puzzle,
  test: FlaskConical,
  model: Workflow,
  network: Network,
  safety: ShieldCheck,
  software: LayoutDashboard,
  navigation: Compass,
  fleet: Cloud,
  automation: Cog,
  compliance: BadgeCheck,
}

type Props = { steps: Step[]; label: string }

// The method followed to solve one project: a rail of steps, and the detail of the
// step that is selected. Each project card shows its own steps.
export default function ProjectSteps({ steps, label }: Props) {
  const [active, setActive] = useState(0)
  if (steps.length === 0) return null
  const step = steps[Math.min(active, steps.length - 1)]

  return (
    <div className="project-steps">
      <div className="project-steps-label">{label}</div>
      <div className="node-rail">
        {steps.map((s, i) => {
          const Icon = icons[s.icon]
          return (
            <button
              key={s.title}
              type="button"
              className={`system-node ${active === i ? 'active' : ''}`}
              aria-pressed={active === i}
              onClick={() => setActive(i)}
            >
              <span className="node-icon"><Icon size={17} /></span>
              <span><strong>{s.title}</strong></span>
              {i < steps.length - 1 && <span className="node-connector" />}
            </button>
          )
        })}
      </div>
      <div className="node-detail" key={step.title} aria-live="polite">
        <h5>{step.title}</h5>
        <p>{step.detail}</p>
        <ul className="metric-list">
          {step.points.map(point => <li key={point}>{point}</li>)}
        </ul>
      </div>
    </div>
  )
}

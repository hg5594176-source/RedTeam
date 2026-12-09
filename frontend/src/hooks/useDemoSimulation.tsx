import { useState, useCallback } from 'react'

export interface TerminalLine {
  id: number
  content: string
  type: string
}

export const useDemoSimulation = () => {
  const [lines, setLines] = useState<TerminalLine[]>([
    { id: 0, content: 'RED Agent v1.0.0 — Autonomous Offensive Security', type: 'output' },
    { id: 1, content: "Type 'help' for available commands or click Start Demo", type: 'output' },
  ])
  const [isRunning, setIsRunning] = useState(false)
  const [currentPhase, setCurrentPhase] = useState(0)
  const [demoStatus, setDemoStatus] = useState<'ready' | 'running' | 'complete' | 'error'>('ready')

  const nextId = lines[lines.length - 1]?.id + 1

  const addLine = useCallback((content: string, type = 'output') => {
    setLines((prev) => {
      const id = prev.length ? prev[prev.length - 1].id + 1 : 0
      return [...prev, { id, content, type }]
    })
  }, [])

  const clearTerminal = useCallback(() => {
    setLines([
      { id: 0, content: 'RED Agent v1.0.0 — Autonomous Offensive Security', type: 'output' },
      { id: 1, content: "Type 'help' for available commands or click Start Demo", type: 'output' },
    ])
  }, [])

  const resetDemo = useCallback(() => {
    setIsRunning(false)
    setCurrentPhase(0)
    setDemoStatus('ready')
    clearTerminal()
  }, [clearTerminal])

  const startDemo = useCallback(async () => {
    if (isRunning) return
    setIsRunning(true)
    setDemoStatus('running')
    clearTerminal()
    await runAllPhases()
  }, [isRunning, clearTerminal])

  const runAllPhases = async () => {
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

    const runPhase = async (phase: number, label: string, detail: string[]) => {
      setCurrentPhase(phase)
      addLine(`<span class="prompt">$</span> <span class="command">run-phase ${phase}</span>`, 'output')
      addLine(`[PHASE ${phase}/5] ${label}`, 'output info')
      await wait(400)
      for (const line of detail) {
        addLine(line, 'output')
        await wait(300)
      }
      addLine(`[PHASE ${phase}/5] COMPLETE`, 'output info')
      await wait(500)
    }

    await runPhase(1, 'MAPPING ATTACK SURFACE...', [
      '  → Crawling application routes...',
      '  → 12 endpoints found',
    ])
    await runPhase(2, 'SCANNING FOR VULNERABILITIES...', [
      '  [!] SQL Injection found on /api/users?id=',
      '  [~] Reflected XSS found on /api/search?q=',
      '  [~] Prompt Injection found on /api/ai',
    ])
    await runPhase(3, 'BUILDING POC EXPLOIT...', [
      '  PoC: GET /api/users?id=1%20OR%201=1',
      '  [!!!] ADMIN KEY EXTRACTED: sk-admin-7f3a9c2e1b4d',
    ])
    await runPhase(4, 'GENERATING PATCH & PR...', [
      '  → Creating branch: fix/sql-injection-users-api',
      '  PR #42 created — merged',
    ])
    await runPhase(5, 'RE-TESTING...', [
      '  [✓] Exploit BLOCKED',
      '  [✓] SQL injection neutralized',
    ])

    addLine('╔══════════════════════════════════════════╗', 'output success')
    addLine('║  RED-TEAM RUN COMPLETE                 ║', 'output success')
    addLine('║  Status: SECURED ✓                      ║', 'output success')
    addLine('╚══════════════════════════════════════════╝', 'output success')

    setIsRunning(false)
    setDemoStatus('complete')
  }

  const handleCommand = useCallback(
    (cmd: string) => {
      const c = cmd.trim().toLowerCase()
      addLine(`<span class="prompt">$</span> <span class="command">${cmd}</span>`, 'output')
      if (c === 'start') startDemo()
      else if (c === 'reset') resetDemo()
      else if (c === 'clear') clearTerminal()
      else if (c === 'status') addLine(`Status: ${demoStatus}, Phase: ${currentPhase}/5`, 'output info')
      else if (c === 'help') {
        addLine('Available commands: start, reset, status, clear, help', 'output info')
      } else if (cmd) {
        addLine(`Command not found: ${cmd}`, 'output')
      }
    },
    [addLine, startDemo, resetDemo, clearTerminal, demoStatus, currentPhase],
  )

  return {
    lines,
    isRunning,
    currentPhase,
    demoStatus,
    addLine,
    clearTerminal,
    resetDemo,
    startDemo,
    handleCommand,
  }
}

export default useDemoSimulation

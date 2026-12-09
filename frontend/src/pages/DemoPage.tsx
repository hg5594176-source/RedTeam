import { useState, useRef, useEffect } from 'react'
import { useDemoSimulation } from '../hooks/useDemoSimulation'
import styles from './DemoPage.module.css'

const PHASE_LABELS: Record<number, string> = {
  1: 'Reconnaissance',
  2: 'Discovery',
  3: 'Exploit',
  4: 'Patch',
  5: 'Verify',
}

export function DemoPage() {
  const { lines, isRunning, currentPhase, demoStatus, startDemo, resetDemo, handleCommand } =
    useDemoSimulation()
  const [input, setInput] = useState('')
  const terminalRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    terminalRef.current?.scrollTo(0, terminalRef.current.scrollHeight)
  }, [lines])

  const handleStart = () => {
    if (isRunning) {
      resetDemo()
    } else {
      startDemo()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleCommand(input)
      setInput('')
    }
  }

  const statusColor =
    demoStatus === 'running' ? '#f5a623' : demoStatus === 'complete' ? '#22c55e' : '#717190'

  return (
    <div className={styles.demoPage}>
      <div className={styles.demoMain}>
        {/* Terminal */}
        <div className={styles.terminalContainer}>
          <div className={styles.terminal}>
            <div className={styles.terminalHeader}>
              <div className={styles.terminalButtons}>
                <span className={`${styles.terminalBtn} ${styles.red}`} />
                <span className={`${styles.terminalBtn} ${styles.yellow}`} />
                <span className={`${styles.terminalBtn} ${styles.green}`} />
              </div>
              <span className={styles.terminalTitle}>red-agent — autonomous mode</span>
              <div className={styles.headerActions}>
                <button className={styles.btnSecondary} onClick={resetDemo}>
                  Reset
                </button>
                <button className={styles.btnPrimary} onClick={handleStart}>
                  {isRunning ? 'Stop' : 'Start Demo'}
                </button>
              </div>
            </div>
            <div className={styles.terminalBody} ref={terminalRef}>
              {lines.map((line) => (
                <div key={line.id} className={`${styles.terminalLine} ${styles[line.type] || ''}`}>
                  {line.content}
                </div>
              ))}
            </div>
            <div className={styles.terminalInputLine}>
              <span className={styles.prompt}>$</span>
              <input
                type="text"
                className={styles.terminalInput}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Enter command..."
                autoComplete="off"
              />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className={styles.sidebar}>
          <div className={styles.configCard}>
            <h3>Target Configuration</h3>
            <div className={styles.statusIndicator}>
              <span
                className={styles.statusDot}
                style={{ background: statusColor, opacity: demoStatus === 'running' ? 1 : 0.5 }}
              />
              <span className={styles.statusText}>
                {demoStatus === 'running'
                  ? `Phase ${currentPhase}/5 running...`
                  : demoStatus === 'complete'
                  ? 'Run complete ✓'
                  : 'Ready to start'}
              </span>
            </div>
          </div>

          <div className={styles.configCard}>
            <h3>Phase Progress</h3>
            <div className={styles.phaseProgress}>
              {[1, 2, 3, 4, 5].map((phase) => {
                const state =
                  currentPhase >= phase
                    ? demoStatus === 'complete' || phase < currentPhase
                      ? 'completed'
                      : 'active'
                    : 'pending'
                return (
                  <div key={phase} className={`${styles.phaseItem} ${styles[state]}`}>
                    <span className={`${styles.phaseIcon} ${styles[state]}`}>
                      {state === 'completed' ? '✓' : state === 'active' ? '◐' : '○'}
                    </span>
                    <span>
                      Phase {phase}: {PHASE_LABELS[phase]}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className={styles.configCard}>
            <h3>Vulnerabilities Found</h3>
            <div className={styles.vulnSummary}>
              {currentPhase >= 2 ? (
                <>
                  <div className={styles.vulnItem}>
                    <span className={styles.vulnName}>SQL Injection</span>
                    <span className={`${styles.vulnSeverity} ${styles.critical}`}>CRITICAL</span>
                  </div>
                  <div className={styles.vulnItem}>
                    <span className={styles.vulnName}>Reflected XSS</span>
                    <span className={`${styles.vulnSeverity} ${styles.high}`}>HIGH</span>
                  </div>
                  <div className={styles.vulnItem}>
                    <span className={styles.vulnName}>Prompt Injection</span>
                    <span className={`${styles.vulnSeverity} ${styles.high}`}>HIGH</span>
                  </div>
                </>
              ) : (
                <div className={styles.vulnItem}>
                  <span className={styles.vulnName}>Waiting for scan...</span>
                </div>
              )}
            </div>
          </div>

          {demoStatus === 'complete' && (
            <div className={styles.resultCard}>
              <h4>SECURED</h4>
              <div className={styles.resultStatus}>✓</div>
              <p>All critical vulnerabilities have been patched and verified.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

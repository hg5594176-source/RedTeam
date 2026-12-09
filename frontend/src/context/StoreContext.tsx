import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Store {
  isDemoRunning: boolean
  currentPhase: number
  demoStatus: string
  setIsDemoRunning: (value: boolean) => void
  setCurrentPhase: (value: number) => void
  setDemoStatus: (value: string) => void
}

export const useStore = create<Store>()(
  persist(
    (set) => ({
      isDemoRunning: false,
      currentPhase: 0,
      demoStatus: 'ready',
      setIsDemoRunning: (value: boolean) => set({ isDemoRunning: value }),
      setCurrentPhase: (value: number) => set({ currentPhase: value }),
      setDemoStatus: (value: string) => set({ demoStatus: value }),
    })),
    {
      name: 'redteam-storage',
    }
  )
)

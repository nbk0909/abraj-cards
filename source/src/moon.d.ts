export const SIGNS: string[]
export function moonAt(date: Date): { longitude: number; sunLongitude: number; elongation: number; lit: number }
export function phaseName(elongation: number): string
export function drawMoon(canvas: HTMLCanvasElement, atlas: HTMLCanvasElement, elongation: number): void

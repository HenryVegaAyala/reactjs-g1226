export function formatHoras(horas: number): string {
  return `${horas} ${horas === 1 ? 'hora' : 'horas'}`
}

/** min~max 안으로 */
export const clamp = ({ value, min, max }: { value: number; min: number; max: number }): number => Math.min(max, Math.max(min, value))

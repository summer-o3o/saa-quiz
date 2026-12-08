import { examMinuteOptions } from '../logic/settingsOptions'
import { useProgress } from '../../../store/progress'
import { Card } from '../../../shared/components/ui/Card'
import { Segmented } from './Segmented'
import { SettingRow } from './SettingRow'
import { Stepper } from './Stepper'

/** 공부 설정: 하루 목표 · 실전 시간 · 합격 기준 */
export const StudyCard = () => {
  const settings = useProgress((s) => s.settings)
  const set = useProgress((s) => s.setSettings)
  return (
    <Card>
      <p className="mb-1 font-bold">공부</p>
      <SettingRow label="하루 목표" desc="목표를 채우면 +50 XP">
        <Stepper value={settings.dailyGoal} onChange={(v) => set({ dailyGoal: v })} min={5} max={100} step={5} unit="문제" />
      </SettingRow>
      <SettingRow label="실전 시간" desc="한국어 시험은 130분 (ESL +30분은 영어로 볼 때만)">
        <Segmented label="실전 시간" value={settings.examMinutes} options={examMinuteOptions()} onChange={(m) => set({ examMinutes: m })} />
      </SettingRow>
      <SettingRow label="합격 기준">
        <Stepper value={settings.passPercent} onChange={(v) => set({ passPercent: v })} min={50} max={90} step={1} unit="%" />
      </SettingRow>
    </Card>
  )
}

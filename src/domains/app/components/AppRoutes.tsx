import { Navigate, Route, Routes } from 'react-router'
import { ExamHome } from '../../exam/components/ExamHome'
import { ExamScreen } from '../../exam/components/ExamScreen'
import { Home } from '../../home/components/Home'
import { ExamResult } from '../../exam/components/ExamResult'
import { ReviewRun } from '../../practice/components/ReviewRun'
import { WrongNote } from '../../practice/components/WrongNote'
import { QuestionDetail } from '../../search/components/QuestionDetail'
import { Search } from '../../search/components/Search'
import { SettingsScreen } from '../../settings/components/SettingsScreen'
import { NewRun } from '../../practice/components/NewRun'
import { SingleRun } from '../../practice/components/SingleRun'
import { Stats } from '../../stats/components/Stats'
import { TopicHome } from '../../practice/components/TopicHome'
import { TopicRun } from '../../practice/components/TopicRun'

/** 주소 → 화면 */
export const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Home />} />
    <Route path="/exam" element={<ExamHome />} />
    <Route path="/exam/run" element={<ExamScreen />} />
    <Route path="/topic" element={<TopicHome />} />
    <Route path="/topic/run" element={<TopicRun />} />
    <Route path="/daily/*" element={<Navigate to="/topic" replace />} />
    <Route path="/single" element={<SingleRun />} />
    <Route path="/new" element={<NewRun />} />
    <Route path="/review" element={<WrongNote />} />
    <Route path="/review/run" element={<ReviewRun />} />
    <Route path="/result/:id" element={<ExamResult />} />
    <Route path="/stats" element={<Stats />} />
    <Route path="/settings" element={<SettingsScreen />} />
    <Route path="/search" element={<Search />} />
    <Route path="/q/:id" element={<QuestionDetail />} />
    <Route path="*" element={<Home />} />
  </Routes>
)

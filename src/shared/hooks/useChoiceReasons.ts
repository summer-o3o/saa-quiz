import { useMemo } from 'react'
import type { Question } from '../../data/schema'
import { choiceReasons, type ChoiceReason } from '../logic/choiceReason'
import { findHighlights, type Highlights } from '../logic/keywords'

type Explained = { hl: Highlights | null; reasons: Record<string, ChoiceReason | undefined> }

const EMPTY: Explained = { hl: null, reasons: {} }

/**
 * 확인한 문제의 형광펜과 보기 카드마다 붙일 해설.
 * 확인 전이거나 문제가 아직 없으면 비어 있다. early return 앞에서 부를 것(훅 규칙).
 */
export const useChoiceReasons = (q: Question | undefined, checked: boolean): Explained =>
  useMemo(() => {
    if (!q || !checked) return EMPTY
    const hl = findHighlights(q)
    return { hl, reasons: choiceReasons(q, hl) }
  }, [q, checked])

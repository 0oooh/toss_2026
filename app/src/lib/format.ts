import type { Candidate } from '../types'
import { dateOf, WEEKDAYS, weekdayOf } from '../data/scenario'

const dayFull = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일']

export function timeLabel(h: number): string {
  const ampm = h < 12 ? '오전' : '오후'
  const h12 = h <= 12 ? h : h - 12
  return `${ampm} ${h12}시`
}

export function candidateLabel(c: Candidate): string {
  return `${dayFull[weekdayOf(c.day)]} ${timeLabel(c.start)}`
}

export function shortLabel(c: Candidate): string {
  return `${WEEKDAYS[weekdayOf(c.day)]} ${timeLabel(c.start)}`
}

export function dayName(c: Candidate): string {
  return dayFull[weekdayOf(c.day)]
}

// day-offset -> "7월 3일"
export function fullDate(day: number): string {
  const { m, d } = dateOf(day)
  return `${m}월 ${d}일`
}

// "오후 2 – 3시" for a 1-hour window
export function rangeLabel(c: Candidate): string {
  const start = c.start
  const end = c.start + 1
  const ampm = start < 12 ? '오전' : '오후'
  const h1 = start <= 12 ? start : start - 12
  const h2 = end <= 12 ? end : end - 12
  return `${ampm} ${h1} – ${h2}시`
}

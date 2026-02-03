// useFilters.tsx
import React, { useState, useEffect } from 'react'
import { IRootState } from '../store'
import { useDispatch, useSelector } from 'react-redux'

export const useFilters = () => {
  const [selectedDepartment, setSelectedDepartment] = useState<string>('')
  const [selectedFunction, setSelectedFunction] = useState<string>('')
  const [selectedSkill, setSelectedSkill] = useState<string>('')
  const [selectedSubskill, setSelectedSubskill] = useState<string>('')
  const [selectedActivities, setSelectedActivities] = useState<string>('')

  const skillSelected: any = useSelector((state: IRootState) => state.utilsSlice.skillSelected)

  useEffect(() => {
    if (skillSelected) {
      setSelectedDepartment(skillSelected.DEPARTMENT)
      setSelectedFunction(skillSelected.FUNCTION)
      setSelectedSkill(skillSelected.SKILLS)
    }
  }, [skillSelected])

  return {
    selectedDepartment,
    setSelectedDepartment,
    selectedFunction,
    setSelectedFunction,
    selectedSkill,
    setSelectedSkill,
    selectedSubskill,
    setSelectedSubskill,
    selectedActivities,
    setSelectedActivities,
  }
}

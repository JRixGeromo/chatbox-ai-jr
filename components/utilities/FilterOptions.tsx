// FilterOptions.tsx
import { FC, ChangeEvent } from 'react'

interface Department {
  DEPARTMENT: string
  FUNCTION: Function[]
}

interface Function {
  text: string
  SKILLS: Skill[]
}

interface Skill {
  text: string
  SUBSKILLS: Subskill[]
}

interface Subskill {
  text: string
  ACTIVITIES: Activity[]
}

interface Activity {
  text: string
}

interface FilterOptionsProps {
  departments: Department[]
  selectedDepartment: string
  setSelectedDepartment: (department: string) => void
  selectedFunction: string
  setSelectedFunction: (func: string) => void
  selectedSkill: string
  setSelectedSkill: (skill: string) => void
  selectedSubskill: string
  setSelectedSubskill: (subskill: string) => void
  selectedActivities: string
  setSelectedActivities: (activities: string) => void
}

const FilterOptions: FC<FilterOptionsProps> = ({
  departments,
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
}) => {
  const filteredDepartment = departments.find(
    (department) => department.DEPARTMENT === selectedDepartment,
  )

  const filteredFunctions = filteredDepartment?.FUNCTION
  const filteredFunction = filteredFunctions?.find((func) => func.text === selectedFunction)

  const filteredSkills = filteredFunction?.SKILLS
  const filteredSkill = filteredSkills?.find((skill) => skill.text === selectedSkill)

  const filteredSubskills = filteredSkill?.SUBSKILLS
  const filteredSubskill = filteredSubskills?.find((subskill) => subskill.text === selectedSubskill)

  const filteredActivities = filteredSubskill?.ACTIVITIES
  const filteredActivity = filteredActivities?.find(
    (activities) => activities.text === selectedActivities,
  )

  return (
    <>
      <div className='flex sm:flex-row flex-col'>
        <label htmlFor='horizontalEmail' className='mb-0 sm:w-1/4 sm:ltr:mr-2 rtl:ml-2'>
          1. Department
        </label>
        {/* <onselect placeholder='Select an option' options={Option} className='flex-1' /> */}
        <select
          className='flex-1'
          value={selectedDepartment}
          onChange={(e: ChangeEvent<HTMLSelectElement>) => setSelectedDepartment(e.target.value)}
        >
          <option value=''>Select Department</option>
          {departments.map((department) => {
            if (department.DEPARTMENT.toLocaleLowerCase() !== 'quick start') {
              return (
                <option key={department.DEPARTMENT} value={department.DEPARTMENT}>
                  {department.DEPARTMENT}
                </option>
              )
            }
          })}
        </select>
      </div>
      <div className='flex sm:flex-row flex-col'>
        <label htmlFor='horizontalPassword' className='mb-0 sm:w-1/4 sm:ltr:mr-2 rtl:ml-2'>
          2. Function
        </label>
        <select
          className='flex-1'
          value={selectedFunction}
          onChange={(e: ChangeEvent<HTMLSelectElement>) => setSelectedFunction(e.target.value)}
        >
          <option value=''>Select Function</option>
          {filteredFunctions?.map((func) => (
            <option key={func.text} value={func.text}>
              {func.text}
            </option>
          ))}
        </select>
      </div>
      <div className='flex sm:flex-row flex-col'>
        <label htmlFor='horizontalPassword' className='mb-0 sm:w-1/4 sm:ltr:mr-2 rtl:ml-2'>
          3. Skill
        </label>
        <select
          className='flex-1'
          value={selectedSkill}
          onChange={(e: ChangeEvent<HTMLSelectElement>) => setSelectedSkill(e.target.value)}
        >
          <option value=''>Select Skill</option>
          {filteredSkills?.map((skill) => (
            <option key={skill.text} value={skill.text}>
              {skill.text}
            </option>
          ))}
        </select>
      </div>
      <div className='flex sm:flex-row flex-col'>
        <label htmlFor='horizontalPassword' className='mb-0 sm:w-1/4 sm:ltr:mr-2 rtl:ml-2'>
          4. Sub-skill
        </label>
        <select
          className='flex-1'
          value={selectedSubskill}
          onChange={(e: ChangeEvent<HTMLSelectElement>) => setSelectedSubskill(e.target.value)}
        >
          <option value=''>Select Subskill</option>
          {filteredSubskills?.map((subskill) => (
            <option key={subskill.text} value={subskill.text}>
              {subskill.text}
            </option>
          ))}
        </select>
      </div>
      <div className='flex sm:flex-row flex-col'>
        <label htmlFor='horizontalPassword' className='mb-0 sm:w-1/4 sm:ltr:mr-2 rtl:ml-2'>
          5. Activity
        </label>
        <select
          className='flex-1'
          value={selectedActivities}
          onChange={(e: ChangeEvent<HTMLSelectElement>) => setSelectedActivities(e.target.value)}
        >
          <option value=''>Select your activity</option>
          {filteredActivities?.map((activity) => (
            <option key={activity.text} value={activity.text}>
              {activity.text}
            </option>
          ))}
        </select>
      </div>

      {/* <div className='flex sm:flex-row flex-col'>
        <label htmlFor='horizontalPassword' className='mb-0 sm:w-1/4 sm:ltr:mr-2 rtl:ml-2'>
          6. Include Company Context or dont use company context.
        </label>
      </div> */}
      <div className='flex sm:flex-row flex-col'>
        <label className='font-semibold'>
          6. Include Company Context or dont use company context.
        </label>
        <label className='inline-flex mb-0 cursor-pointer'>
          <span className='text-white-dark ml-8'>
            <input type='checkbox' className='form-checkbox' />
          </span>
        </label>
      </div>
    </>
  )
}

export default FilterOptions

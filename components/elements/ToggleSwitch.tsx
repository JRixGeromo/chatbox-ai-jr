import React from 'react'

interface ToggleSwitchProps {
  checked: boolean
  onToggle: (checked: boolean) => void
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({ checked, onToggle }) => {
  const borderColorClass = checked ? 'border-primary' : 'border-warning'

  return (
    <label className={`w-[175px] h-8 relative flex items-center border ${borderColorClass}`}>
      <input
        type='checkbox'
        className='custom_switch absolute w-full h-full opacity-0 z-10 cursor-pointer peer'
        id='custom_switch_checkbox1'
        onChange={() => onToggle(!checked)}
        checked={checked}
      />
      <span
        className={`outline_checkbox bg-icon border-0 border-[#ebedf2] dark:border-white-dark block h-full before:absolute before:left-1 before:bg-warning dark:before:bg-white-dark before:bottom-1 before:w-6 before:h-6
          before:bg-[url(/assets/images/checked.svg)] before:bg-no-repeat before:bg-center filter-warning peer-checked:before:left-36 peer-checked:before:bg-[url(/assets/images/checked.svg)] 
          peer-checked:border-primary peer-checked:before:bg-primary before:transition-all before:duration-300`}
      >
        {!checked && (
          <span className='mt-1 label absolute right-1 text-gray-700 dark:text-white-dark'>
            Switch to Quick Start
          </span>
        )}
        {checked && (
          <span
            className='mt-1 label absolute left-5 text-gray-700 dark:text-white-dark'
            style={{ width: '100%' }}
          >
            Switch to Atom
          </span>
        )}
      </span>
    </label>
  )
}

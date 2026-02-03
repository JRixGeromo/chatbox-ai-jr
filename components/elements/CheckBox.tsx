import React from 'react'

interface Props {
  isChecked: boolean
  handleChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  label: string
}

const Checkbox = (props: Props) => {
  return (
    <div>
      <input
        className='form-checkbox'
        type='checkbox'
        id={props.label}
        checked={props.isChecked}
        onChange={props.handleChange}
      />
      {/* <label htmlFor={props.label}>{props.label}</label> */}
      <span className='text-white-dark'>{props.label}</span>
    </div>
  )
}
export default Checkbox

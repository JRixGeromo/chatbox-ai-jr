import React, { ChangeEvent } from 'react'
import MaskedInput from 'react-text-mask'

interface PostalCodeInputProps {
  value: string
  onChange: (value: string) => void
  isUSPostalCode: boolean
  isValid: boolean
}

const PostalCodeInput: React.FC<PostalCodeInputProps> = ({
  value,
  onChange,
  isUSPostalCode,
  isValid,
}) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value
    onChange(newValue)
  }

  const mask = isUSPostalCode
    ? [/\d/, /\d/, /\d/, /\d/, /\d/, '-', /\d/, /\d/, /\d/, /\d/]
    : [/[A-Za-z]/, /[A-Za-z]/, /\d/, /\d/, ' ', /\d/, /[A-Za-z]/, /[A-Za-z]/]

  return (
    <MaskedInput
      className={isValid ? 'form-input' : 'form-input text-red-700'}
      mask={mask}
      value={value}
      onChange={handleChange}
      guide={false}
      //placeholderChar={'\u2000'} // Use an empty space as a placeholder
      placeholder={'Zip code'}
      showMask={true}
    />
  )
}

export default PostalCodeInput

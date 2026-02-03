import { useState } from 'react'

const main: any = [
  {
    SEO: ['SEO1', 'SEO2', 'SEO3', 'SEO4'],
  },
  {
    'R&D': ['R&D1', 'R&D2', 'R&D3', 'R&D4'],
  },
  {
    Marketing: ['Marketing1', 'Marketing2', 'Marketing3', 'Marketing4'],
  },
  {
    'Online PR': ['Online PR1', 'Online PR2', 'Online PR3', 'Online PR4'],
  },
]

const subButtons: any = {
  SEO1: ['SEO1-1', 'SEO1-2', 'SEO1-3', 'SEO1-4'],
  SEO2: ['SEO2-1', 'SEO2-2', 'SEO2-3', 'SEO2-4'],
  SEO3: ['SEO3-1', 'SEO3-2', 'SEO3-3', 'SEO3-4'],
  SEO4: ['SEO4-1', 'SEO4-2', 'SEO4-3', 'SEO4-4'],
  'R&D1': ['R&D1-1', 'R&D1-2', 'R&D1-3', 'R&D1-4'],
  'R&D2': ['R&D2-1', 'R&D2-2', 'R&D2-3', 'R&D2-4'],
  'R&D3': ['R&D3-1', 'R&D3-2', 'R&D3-3', 'R&D3-4'],
  'R&D4': ['R&D4-1', 'R&D4-2', 'R&D4-3', 'R&D4-4'],
  Marketing1: ['Marketing1-1', 'Marketing1-2', 'Marketing1-3', 'Marketing1-4'],
  Marketing2: ['Marketing2-1', 'Marketing2-2', 'Marketing2-3', 'Marketing2-4'],
  Marketing3: ['Marketing3-1', 'Marketing3-2', 'Marketing3-3', 'Marketing3-4'],
  Marketing4: [
    'Marketing4-1',
    'Marketing4-2',
    'Marketing4-3',
    'Marketing4-4',
    'Marketing4-5',
    'Marketing4-6',
    'Marketing4-7',
    'Marketing4-8',
  ],
  'Online PR1': ['Online PR1-1', 'Online PR1-2', 'Online PR1-3', 'Online PR1-4'],
  'Online PR2': ['Online PR2-1', 'Online PR2-2', 'Online PR2-3', 'Online PR2-4'],
  'Online PR3': ['Online PR3-1', 'Online PR3-2', 'Online PR3-3', 'Online PR3-4'],
  'Online PR4': ['Online PR4-1', 'Online PR4-2', 'Online PR4-3', 'Online PR4-4'],
}

const IndexPage = () => {
  const [selectedMain, setSelectedMain] = useState<string | null>(null)
  const [selectedSub, setSelectedSub] = useState<string | null>(null)

  const handleMainClick = (mainCategory: string) => {
    setSelectedMain(mainCategory)
    setSelectedSub(null)
  }

  const handleSubClick = (subCategory: string) => {
    setSelectedSub(subCategory)
  }

  const displayedSubButtons = selectedMain && selectedSub ? subButtons[selectedSub] || [] : []

  return (
    <div className='p-8'>
      <h1 className='text-2xl font-bold mb-4'>Button App</h1>
      <div className='flex space-x-4 justify-center'>
        {main.map((categoryObj: any) => {
          const mainCategory = Object.keys(categoryObj)[0]
          return (
            <button
              key={mainCategory}
              className={`bg-blue-500 text-white px-4 py-2 rounded ${
                selectedMain === mainCategory ? 'bg-blue-700' : ''
              }`}
              onClick={() => handleMainClick(mainCategory)}
            >
              {mainCategory}
            </button>
          )
        })}
      </div>
      {selectedMain && (
        <div className='mt-4 space-x-4 flex flex-wrap justify-center'>
          {main
            .find((item: any) => Object.keys(item)[0] === selectedMain)
            [selectedMain].map((subCategory: string) => (
              <div key={subCategory} className='space-y-2'>
                <button
                  key={subCategory}
                  className={`bg-gray-200 text-gray-700 hover:bg-gray-300 hover:text-gray-800 px-4 py-2 rounded ${
                    selectedSub === subCategory ? 'bg-gray-400' : ''
                  }`}
                  onClick={() => handleSubClick(subCategory)}
                >
                  {subCategory}
                </button>
              </div>
            ))}
        </div>
      )}
      {selectedSub && (
        <div className='mt-4 space-x-4 flex flex-wrap justify-center'>
          {displayedSubButtons.map((item: string) => (
            <div key={item} className='space-y-2'>
              <button
                key={item}
                className={`bg-gray-200 text-gray-700 hover:bg-gray-300 hover:text-gray-800 px-4 py-2 rounded`}
              >
                {item}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default IndexPage

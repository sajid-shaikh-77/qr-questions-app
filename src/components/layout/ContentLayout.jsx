import React from 'react'

const ContentLayout = ({children}) => {
  return (
    <main className='pt-20 h-screen'>
        <div className='h-full'>{children}</div>
    </main>
  )
}

export default ContentLayout

import React from 'react'

const SummaryCard = ({icon,text,number,color}) => {

    // Vérifie si `number` est un objet, et l'affiche correctement
    const displayNumber = typeof number === "object" ? JSON.stringify(number) : number;

  return (
    <div className='rounded flex bg-white min-w-[200px]'>
        <div className={`text-3xl flex justify-center items-center  text-white px-4 ${color}`}>
            {icon}

        </div>
        <div className='pl-4 py-1'>
            <p className='text-xm font-semibold'>{text}</p>
            <p className='text-xl font-bold'>{number}</p>

        </div>
    </div>
  )
}

export default SummaryCard




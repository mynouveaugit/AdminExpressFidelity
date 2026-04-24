import React from 'react';

const SummaryCard = ({ icon, text, number, colorClass, iconColor }) => {
  return (
    <div className='bg-white/5 p-4 rounded-[1.5rem] border border-white/10 flex flex-col gap-3 hover:bg-white/10 transition-all group overflow-hidden'>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${colorClass} group-hover:scale-110 transition-transform`}>
            {React.cloneElement(icon, { className: iconColor })}
        </div>
        <div>
            <p className='text-[#FFFFFF]/70 text-sm mb-1 truncate'>{text}</p>
            <h2 className='text-xl text-[#FFFFFF] leading-tight'>{number}</h2>
        </div>
    </div>
  );
};

export default SummaryCard;
import React from 'react';
import Image from 'next/image';
import { FaCartShopping } from 'react-icons/fa6';

interface LogoProps {
  size?: 'sm' | 'lg';
}

const Logo: React.FC<LogoProps> = ({ size = 'sm' }) => {
  const iconSize = size === 'lg' ? 35 : 25;

  return (
    <div className="flex flex-row gap-2 items-center">
      <Image
        src="/assets/logo.png"
        alt="logo"
        width={iconSize}
        height={iconSize}
      />
      <p className={`text-slate-400 ${size === 'sm' ? 'text-sm' : 'text-lg'}`}>
        keyboard
      </p>
    </div>
  );
};

export default Logo;
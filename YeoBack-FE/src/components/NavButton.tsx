import React from 'react';
import { useNavigate } from 'react-router-dom'; // 1. useNavigate 임포트
import { type LucideIcon } from 'lucide-react';

interface NavButtonProps {
  Icon: LucideIcon;
  label?: string;
  onClick?: () => void;
  variant?: 'main' | 'header';
  to?: string; 
}

const NavButton = ({ Icon, label, onClick, variant = 'main', to }: NavButtonProps) => {
  const navigate = useNavigate(); 

  const handleClick = () => {
    if (to) {
      navigate(to); 
    }
    if (onClick) {
      onClick(); // 추가로 전달된 onClick 함수가 있으면 실행
    }
  };

  if (variant === 'main') {
    return (
      <button onClick={handleClick} className="flex flex-col items-center gap-2 group">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center group-hover:bg-blue-50 transition-colors shadow-sm">
          <Icon size={32} className="text-gray-700" />
        </div>
        {label && <span className="font-gaegu text-xl tracking-widest">{label}</span>}
      </button>
    );
  }

  return (
    <button onClick={handleClick} className="p-2 rounded-full hover:bg-gray-100 transition-colors">
      <Icon size={20} className="text-gray-700" />
    </button>
  );
};

export default NavButton;
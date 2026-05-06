import React from 'react'
import { type LucideIcon } from 'lucide-react';

interface NavButtonProps {
  Icon: LucideIcon;
  label: string;
  onClick?: () => void;
}

const NavButton = () => {
  return (
    <div>NavButton</div>
  )
}

export default NavButton
import React from 'react'
import { Plane, BookOpen, User } from 'lucide-react'

const Header = () => {
  return (
    <header className="w-full px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
            <div className="logo" >
                <a href="/" className="text-xl font-bold text-gray-800 opacity-30">여백</a>  {/*나중에 라우터로 변경*/} 
            </div>
            <nav className='header-nav'>
                {/*로그인 전 스타일*/}
                <div className="flex items-center gap-2 text-sm text-gray-600">
                    <a href="/login" className="hover:text-black opacity-70">로그인</a>
                    <span className="text-gray-300">/</span>
                    <a href='signup' className="hover:text-black opacity-70">회원가입</a>
                </div>
                {/*로그인 후 스타일. 후에 함수 설정으로 변화*/}

                <ul className="hidden icon-menu items-center gap-6">
                    <li>
                        <button type="button" className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                            <Plane size={20} className="text-gray-700" />
                        </button>
                    </li>
                    <li>
                        <button type="button" className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                            <BookOpen size={20} className="text-gray-700" />
                        </button>
                    </li>
                    <li>
                        <button type="button" className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                            <User size={20} className="text-gray-700" />
                        </button>
                    </li>
                </ul>
            </nav>
        </div>
    </header>
  )
}

export default Header
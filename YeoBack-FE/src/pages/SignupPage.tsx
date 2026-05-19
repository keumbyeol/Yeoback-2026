import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import { useAuth } from '../context/AuthContext';

const SignupPage = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  
  // 1: 아이디, 2: 닉네임, 3: 이메일, 4: 비밀번호, 5: 가입 완료 화면
  const [currentStep, setCurrentStep] = useState(1);
  
  const [loginId, setLoginId] = useState('');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');

  // 👇 소셜 로그인 주소 이동 핸들러 (.env의 VITE_API_URL만 명확히 사용)
  const handleSocialLogin = (provider: 'google' | 'kakao' | 'naver') => {
    const baseUrl = import.meta.env.VITE_API_URL;

    if (!baseUrl) {
      console.error("환경 변수 VITE_API_URL이 설정되지 않았습니다.");
      return;
    }
    
    const cleanBaseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    window.location.href = `${cleanBaseUrl}/oauth2/authorization/${provider}`;
  };

  // 각 단계별 유효성 검사 및 다음 단계 이동
  const nextStep = () => {
    if (currentStep === 1) {
      if (!loginId.trim()) return alert('아이디를 입력해주세요.');
      if (loginId.length < 4) return alert('아이디는 최소 4글자 이상이어야 합니다.');
    }
    
    if (currentStep === 2) {
      if (!nickname.trim()) return alert('닉네임을 입력해주세요.');
      if (nickname.length < 2) return alert('닉네임은 최소 2글자 이상이어야 합니다.');
    }
    
    if (currentStep === 3) {
      if (!email.trim()) return alert('이메일을 입력해주세요.');
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) return alert('올바른 이메일 형식이 아닙니다.');
    }
    
    setCurrentStep((prev) => prev + 1);
  };

  const prevStep = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const handleSignup = async () => {
    if (!password || !passwordConfirm) {
      alert('비밀번호를 입력해주세요.');
      return;
    }
    if (password.length < 4) {
      alert('비밀번호는 최소 4글자 이상이어야 합니다.');
      return;
    }
    if (password !== passwordConfirm) {
      alert('비밀번호가 일치하지 않습니다.');
      return;
    }
    
    try {
      await signup({ loginId, nickname, email, password });
      setCurrentStep(5);
    } catch (error) {
      console.error('회원가입 오류:', error);
      alert('회원가입에 실패했습니다. 다시 시도해주세요.');
    }
  };

  return (
    <div className="min-h-screen bg-sky-100 flex flex-col items-center">
      <Header />

      <main className="w-full max-w-md px-6 py-16">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-12 shadow-lg flex flex-col items-center gap-6">

          <h1 className="font-gaegu text-4xl tracking-widest mb-2">회원가입</h1>

      
          {currentStep <= 4 && (
            <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-sky-400 h-full transition-all duration-300" 
                style={{ width: `${(currentStep / 4) * 100}%` }}
              />
            </div>
          )}

          <div className="w-full flex flex-col gap-4 mt-2">
     
            {currentStep === 1 && (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <label className="font-gaegu text-gray-600 text-lg ml-2">사용할 아이디를 입력해주세요</label>
                  <input
                    type="text"
                    placeholder="아이디 (4자 이상)"
                    value={loginId}
                    onChange={(e) => setLoginId(e.target.value)}
                    className="w-full h-12 px-6 rounded-full border border-gray-300 bg-white/70 focus:outline-none focus:ring-2 focus:ring-sky-200 font-gaegu text-lg"
                  />
                </div>

             
                <div className="w-full flex flex-col items-center gap-3 border-t border-gray-200/50 pt-4">
                  <span className="font-gaegu text-gray-400 text-sm">소셜 계정으로 간편 가입</span>
                  
                  <div className="flex items-center justify-center gap-6">
                    {/* 구글 버튼 */}
                    <button
                      onClick={() => handleSocialLogin('google')}
                      className="w-12 h-12 rounded-full bg-white border border-gray-200 shadow-sm flex items-center justify-center hover:scale-105 transition-transform"
                      title="구글 가입"
                    >
                      <span className="font-sans font-bold text-lg text-gray-600">G</span>
                    </button>

                    {/* 카카오 버튼 */}
                    <button
                      onClick={() => handleSocialLogin('kakao')}
                      className="w-12 h-12 rounded-full bg-[#FEE500] flex items-center justify-center hover:scale-105 transition-transform"
                      title="카카오 가입"
                    >
                      <span className="font-sans font-bold text-lg text-[#191919]">K</span>
                    </button>

                    {/* 네이버 버튼 */}
                    <button
                      onClick={() => handleSocialLogin('naver')}
                      className="w-12 h-12 rounded-full bg-[#03C75A] flex items-center justify-center hover:scale-105 transition-transform"
                      title="네이버 가입"
                    >
                      <span className="font-sans font-bold text-lg text-white">N</span>
                    </button>
                  </div>
                </div>
               
              </div>
            )}

          
            {currentStep === 2 && (
              <div className="flex flex-col gap-2">
                <label className="font-gaegu text-gray-600 text-lg ml-2">멋진 닉네임을 정해주세요</label>
                <input
                  type="text"
                  placeholder="닉네임 (2자 이상)"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full h-12 px-6 rounded-full border border-gray-300 bg-white/70 focus:outline-none focus:ring-2 focus:ring-sky-200 font-gaegu text-lg"
                />
              </div>
            )}

           
            {currentStep === 3 && (
              <div className="flex flex-col gap-2">
                <label className="font-gaegu text-gray-600 text-lg ml-2">이메일 주소를 입력해주세요</label>
                <input
                  type="type"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-12 px-6 rounded-full border border-gray-300 bg-white/70 focus:outline-none focus:ring-2 focus:ring-sky-200 font-gaegu text-lg"
                />
              </div>
            )}

            {currentStep === 4 && (
              <div className="flex flex-col gap-2">
                <label className="font-gaegu text-gray-600 text-lg ml-2">안전한 비밀번호를 설정해주세요</label>
                <input
                  type="password"
                  placeholder="비밀번호"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-12 px-6 rounded-full border border-gray-300 bg-white/70 focus:outline-none focus:ring-2 focus:ring-sky-200 font-gaegu text-lg mb-2"
                />
                <input
                  type="password"
                  placeholder="비밀번호 확인"
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  className="w-full h-12 px-6 rounded-full border border-gray-300 bg-white/70 focus:outline-none focus:ring-2 focus:ring-sky-200 font-gaegu text-lg"
                />
              </div>
            )}

            {currentStep === 5 && (
              <div className="flex flex-col items-center justify-center py-6 text-center animate-fade-in">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="font-gaegu text-3xl text-gray-800 font-bold mb-2">
                  회원가입 성공!
                </h2>
                <p className="font-gaegu text-lg text-gray-500 mb-6">
                  {nickname}님, 가입을 진심으로 축하합니다.<br />
                </p>
                <button
                  onClick={() => navigate('/login')}
                  className="w-full h-12 rounded-full bg-sky-500 text-white font-gaegu text-xl tracking-widest hover:bg-sky-600 transition-colors shadow-md"
                >
                  로그인하러 가기
                </button>
              </div>
            )}
          </div>

          {currentStep <= 4 && (
            <div className="w-full flex gap-3 mt-4">
              {currentStep > 1 && (
                <button
                  onClick={prevStep}
                  className="w-1/3 h-12 rounded-full bg-gray-200 text-gray-700 font-gaegu text-xl hover:bg-gray-300 transition-colors"
                >
                  이전
                </button>
              )}
              
              {currentStep < 4 ? (
                <button
                  onClick={nextStep}
                  className="flex-1 h-12 rounded-full bg-gray-800 text-white font-gaegu text-xl tracking-widest hover:bg-black transition-colors"
                >
                  다음
                </button>
              ) : (
                <button
                  onClick={handleSignup}
                  className="flex-1 h-12 rounded-full bg-sky-500 text-white font-gaegu text-xl tracking-widest hover:bg-sky-600 transition-colors"
                >
                  가입하기
                </button>
              )}
            </div>
          )}

          {currentStep === 1 && (
            <div className="flex items-center gap-2 font-gaegu text-gray-500 text-lg">
              <span>이미 계정이 있으신가요?</span>
              <Link to="/login" className="text-gray-800 underline hover:text-black transition-colors">
                로그인
              </Link>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default SignupPage;
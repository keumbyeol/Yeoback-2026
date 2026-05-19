import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LOCAL_STORAGE_KEY } from '../constants/key';

const OAuthCallbackPage = () => {
  const navigate = useNavigate();
  const { setAccessToken } = useAuth();
  
  // 깃발(Ref) 세우기: 처음엔 false(처리 전) 상태로 둡니다.
  const isProcessing = useRef(false);

  useEffect(() => {
    // 💥 리액트가 두 번째로 강제 실행했을 때: 
    // 이미 깃발이 true라면 에러 로직으로 안 가고 여기서 즉시 탈출(무시)합니다!
    if (isProcessing.current) return;

    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (token) {
   
      isProcessing.current = true;


      localStorage.setItem(LOCAL_STORAGE_KEY.accessToken, token);
      
 
      if (setAccessToken) {
        setAccessToken(token);
      }


      navigate('/', { replace: true });
    } else {
   
      if (isProcessing.current) return;

      console.error('소셜 토큰을 찾을 수 없습니다.');
      alert('소셜 로그인에 실패했습니다. 다시 시도해 주세요.');
      navigate('/login', { replace: true });
    }
  }, [navigate, setAccessToken]);

  return (
    <div className="min-h-screen bg-sky-100 flex items-center justify-center font-gaegu text-2xl text-gray-700">
      로그인 처리 중입니다. 잠시만 기다려주세요...
    </div>
  );
};

export default OAuthCallbackPage;
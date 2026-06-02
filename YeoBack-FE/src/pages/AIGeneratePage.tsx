import { useNavigate } from 'react-router-dom';
import AIGenerateModal from '../components/AIGenerateModal';

const AIGeneratePage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-sky-100">
      <AIGenerateModal
        onClose={() => navigate(-1)}
        onGenerated={(days, meta) => {
          navigate(
            `/travel-plan?cities=${encodeURIComponent(meta?.cities.join(',') ?? '')}`,
            { state: { generatedDays: days } }
          );
        }}
      />
    </div>
  );
};

export default AIGeneratePage;

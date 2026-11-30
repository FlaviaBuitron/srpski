import { useEffect, useMemo } from 'react';
import { useContent } from '../hooks/useContent.jsx';
import { useProgress } from '../hooks/useProgress.jsx';
import { allWords } from '../services/content.js';
import { buildLessonSteps } from '../utils/lessonBuilder.js';
import { navigate } from '../router.js';
import SessionPlayer from '../components/SessionPlayer.jsx';

export default function LessonPage({ unitId, lessonId }) {
  const content = useContent();
  const { completeLesson, introduceWords, setLastLesson } = useProgress();
  const unit = content.units[unitId];
  const lesson = unit?.lessons.find((l) => l.id === lessonId);

  const built = useMemo(() => {
    if (!lesson) return null;
    const level = content.index.levels.find((l) => l.id === unit.level);
    const levelUnits = (level?.unitIds || [unit.id]).map((id) => content.units[id]);
    return buildLessonSteps(unit, lesson, allWords(content), levelUnits);
  }, [unit, lesson, content]);

  useEffect(() => {
    if (lesson) setLastLesson(`${unitId}/${lessonId}`);
  }, [unitId, lessonId, lesson, setLastLesson]);

  if (!lesson)
    return (
      <main className="page">
        <p>Lección no encontrada. <a href="#/aprender">Volver</a></p>
      </main>
    );

  return (
    <SessionPlayer
      title={`Unidad ${unit.number} · ${lesson.title}`}
      steps={built.steps}
      isTest={lesson.type === 'test'}
      onExit={() => navigate(`/unidad/${unitId}`)}
      onFinish={(score) => {
        if (built.introduce.length) introduceWords(built.introduce);
        completeLesson(unitId, lessonId, score, lesson.type === 'test');
        navigate(`/unidad/${unitId}`);
      }}
    />
  );
}

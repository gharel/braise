import { Check, X } from 'lucide-react';
import { useEtat } from '@/app/store';
import { QUESTIONS } from '@/contenu/questions';
import { autre, etapeQuiz, questionsQuiz, repondreQuiz, scoreQuiz } from '@/domaine/jeux';
import { EcranJeu, Initiale, majJeux, Passage, Tour, usePrenoms } from './commun';

export function Quiz() {
  const etat = useEtat();
  const p = etat.jeux.quiz;
  const prenoms = usePrenoms();

  if (!p) {
    const ids = questionsQuiz(etat, QUESTIONS);
    return (
      <EcranJeu titre="Vous me connaissez ?">
        <p className="petit attenue">Dix questions de goûts. Chacun répond pour soi, puis devine la réponse de l’autre. Le score se compte à deux.</p>
        {etat.jeux.quizMeilleur > 0 && <p className="petit chiffres">Votre meilleure partie : {etat.jeux.quizMeilleur} bonnes devinettes sur 20.</p>}
        <button type="button" className="ui-btn ui-btn--lg ui-btn--block" disabled={ids.length < 5} onClick={() => majJeux(() => ({ quiz: { questions: ids, reponses: { A: {}, B: {} }, tour: 'A', passage: true } }))}>Nouvelle partie</button>
      </EcranJeu>
    );
  }

  const pret = () => majJeux((j) => ({ quiz: j.quiz && { ...j.quiz, passage: false } }));

  if (p.tour === 'revelation') {
    if (p.passage) return <EcranJeu titre="Vous me connaissez ?"><Passage qui={null} texte="Toutes les réponses sont là. Découvrez-les ensemble." onPret={pret} /></EcranJeu>;
    const score = scoreQuiz(p);
    const max = p.questions.length * 2;
    const terminer = () => majJeux((j) => ({ quiz: null, quizMeilleur: Math.max(j.quizMeilleur, score) }));
    return (
      <EcranJeu titre="Vous me connaissez ?">
        <div className="entete"><h2 className="chiffres">{score} bonnes devinettes sur {max}</h2><p className="petit attenue">À deux, pas l’un contre l’autre.</p></div>
        <ul className="liste" style={{ gap: 10 }}>
          {p.questions.map((id) => {
            const q = QUESTIONS.find((x) => x.id === id);
            if (!q) return null;
            const a = p.reponses.A[id] ?? [];
            const b = p.reponses.B[id] ?? [];
            const ligne = (qui: 'A' | 'B', soi?: number, devine?: number) => (
              <div className="ligne-flex petit"><Initiale qui={qui} /><span style={{ flex: 1 }}>{soi !== undefined ? q.choix[soi] : '?'}</span>
                {devine === soi ? <Check size={16} aria-label={`${prenoms[autre(qui)]} a deviné`} style={{ color: 'var(--primary)' }} /> : <X size={16} aria-label={`${prenoms[autre(qui)]} pensait : ${devine !== undefined ? q.choix[devine] : '?'}`} className="attenue" />}
              </div>
            );
            return (
              <li key={id} className="carte" style={{ gap: 6 }}>
                <p className="carte__titre">{q.texte}</p>
                {ligne('A', a[0], b[1])}
                {ligne('B', b[0], a[1])}
              </li>
            );
          })}
        </ul>
        <button type="button" className="ui-btn ui-btn--lg ui-btn--block" onClick={terminer}>Terminer</button>
      </EcranJeu>
    );
  }

  const qui = p.tour;
  if (p.passage) return <EcranJeu titre="Vous me connaissez ?"><Passage qui={qui} texte={`Rendez le téléphone à ${prenoms[qui]}. ${prenoms[autre(qui)]} ne regarde pas.`} onPret={pret} /></EcranJeu>;
  const e = etapeQuiz(p)!;
  const q = QUESTIONS.find((x) => x.id === e.id)!;
  return (
    <EcranJeu titre="Vous me connaissez ?" actions={<span className="tres-petit attenue chiffres">{e.rang + 1} / {p.questions.length}</span>}>
      <Tour qui={qui}>{e.quoi === 0 ? <>Pour vous, <b>{prenoms[qui]}</b></> : <>Et selon vous, pour <b>{prenoms[autre(qui)]}</b> ?</>}</Tour>
      <div className="carte-envie" style={{ minHeight: 160 }}><p className="carte-envie__texte">{q.texte}</p></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {q.choix.map((c, i) => <button key={c} type="button" className="ui-btn ui-btn--lg ui-btn--block ui-btn--outline" onClick={() => majJeux((j) => ({ quiz: j.quiz && repondreQuiz(j.quiz, e.id, e.quoi, i) }))}>{c}</button>)}
      </div>
    </EcranJeu>
  );
}

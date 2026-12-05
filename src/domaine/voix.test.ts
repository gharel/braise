import { describe, expect, it } from 'vitest';
import { choisirVoix, classerVoix, PAUSES, phrases, segmentsDe, voixDeBase, type VoixInfo } from './voix';

const v = (name: string, lang = 'fr-FR', localService = true): VoixInfo => ({ name, lang, voiceURI: name, localService });

describe('voix de lecture', () => {
  it('préfère les voix naturelles et françaises', () => {
    const l = [v('Microsoft Hortense - French (France)'), v('English', 'en-US'), v('Microsoft Denise Online (Natural) - French (France)', 'fr-FR', false), v('Amélie', 'fr-CA')];
    expect(classerVoix(l).map((x) => x.name)[0]).toContain('Denise');
    expect(classerVoix(l)).toHaveLength(3);
    expect(voixDeBase(l)).toBe(false);
    expect(voixDeBase([v('Microsoft Hortense - French (France)')])).toBe(true);
  });
  it('garde la voix choisie tant qu’elle existe', () => {
    const l = [v('Thomas'), v('Hortense')];
    expect(choisirVoix(l, 'Hortense')?.name).toBe('Hortense');
    expect(choisirVoix(l, 'Disparue')?.name).toBe('Thomas');
  });
  it('découpe en phrases avec des pauses', () => {
    const s = phrases('Elle sourit. Puis… rien. « Viens ! » dit-il');
    expect(s.map((x) => x.texte)).toEqual(['Elle sourit.', 'Puis…', 'rien.', '« Viens ! »', 'dit-il']);
    expect(s[1].pause).toBe(PAUSES.suspension);
    expect(s.at(-1)?.pause).toBe(PAUSES.paragraphe);
  });
  it('garde le personnage des répliques', () => {
    const s = segmentsDe({ genre: 'voix', repliques: [{ qui: 'A', texte: 'Salut. Toi.' }, { qui: 'recit', texte: 'Silence.' }] });
    expect(s.map((x) => x.qui)).toEqual(['A', 'A', 'recit']);
  });
});

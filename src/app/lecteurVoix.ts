// Lecture à voix haute phrase par phrase, avec pauses de conteur (spec 011).
import { useEffect, useState } from 'react';
import { choisirVoix, classerVoix, type Segment } from '@/domaine/voix';

/** Voix françaises de l'appareil, la plus naturelle d'abord ; se met à jour quand le navigateur les charge. */
export function useVoixFr(): SpeechSynthesisVoice[] {
  const [voix, setVoix] = useState<SpeechSynthesisVoice[]>(() => (typeof speechSynthesis !== 'undefined' ? classerVoix(speechSynthesis.getVoices()) : []));
  useEffect(() => {
    const s = window.speechSynthesis;
    if (!s) return;
    const maj = () => setVoix(classerVoix(s.getVoices()));
    maj();
    s.addEventListener('voiceschanged', maj);
    return () => s.removeEventListener('voiceschanged', maj);
  }, []);
  return voix;
}

export interface OptionsVoix { voix: SpeechSynthesisVoice[]; uri?: string; uri2?: string; vitesse: number; hauteur: number }

let jeton = 0;
let minuteur = 0;

export function arreterVoix(): void {
  jeton++;
  window.clearTimeout(minuteur);
  window.speechSynthesis?.cancel();
}

/** Voix de chaque personnage : A et le récit prennent la voix choisie, B la seconde (ou une autre bonne voix). */
function voixPour(qui: Segment['qui'], o: OptionsVoix): SpeechSynthesisVoice | undefined {
  const v1 = choisirVoix(o.voix, o.uri);
  if (qui !== 'B') return v1;
  return (o.uri2 ? o.voix.find((v) => v.voiceURI === o.uri2) : undefined) ?? o.voix.find((v) => v !== v1) ?? v1;
}

/** Lit les segments l'un après l'autre ; onFin à la fin ou à l'arrêt. */
export function lireSegments(segments: Segment[], o: OptionsVoix, onFin: () => void): void {
  const s = window.speechSynthesis;
  arreterVoix();
  if (!s || !segments.length) { onFin(); return; }
  const mien = ++jeton;
  const suivant = (i: number) => {
    if (mien !== jeton) return;
    if (i >= segments.length) { onFin(); return; }
    const seg = segments[i];
    const u = new SpeechSynthesisUtterance(seg.texte);
    const v = voixPour(seg.qui, o);
    u.lang = v?.lang ?? 'fr-FR';
    if (v) u.voice = v;
    u.rate = o.vitesse;
    u.pitch = o.hauteur;
    u.onend = () => { if (mien === jeton) minuteur = window.setTimeout(() => suivant(i + 1), seg.pause); };
    u.onerror = () => { if (mien === jeton) { jeton++; onFin(); } };
    // Navigateur piloté par un robot (tests) : la voix de Windows passe outre --mute-audio, on simule la fin.
    if (navigator.webdriver) window.setTimeout(() => u.onend?.(new Event('end') as SpeechSynthesisEvent), 0);
    else s.speak(u);
  };
  suivant(0);
}

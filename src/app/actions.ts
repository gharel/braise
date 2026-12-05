// Actions sur l'état (coches, statuts, moments), partagées par les écrans.
import { aujourdhui, cle, nouvelId, type Moment, type Statut, type TypeElement } from '@/domaine/etat';
import { modifier } from './store';

export interface Ref {
  type: TypeElement;
  ref: string;
}

export function basculerStatut(type: TypeElement, id: string, statut: Statut): void {
  modifier((e) => {
    const k = cle(type, id);
    const statuts = { ...e.statuts };
    if (statuts[k] === statut) delete statuts[k];
    else statuts[k] = statut;
    return { ...e, statuts };
  });
}

export function ajouterMoment(elements: Ref[], details: Partial<Moment> = {}, defi = false): string | undefined {
  if (elements.length === 0) return undefined;
  const [premier, ...autres] = elements;
  const id = nouvelId();
  modifier((e) => {
    const m: Moment = defi
      ? { id, date: details.date ?? aujourdhui(), ...details, type: 'defi', ref: `${premier.type}:${premier.ref}`, avec: elements }
      : { id, date: details.date ?? aujourdhui(), ...details, type: premier.type, ref: premier.ref, avec: autres.length ? autres : undefined };
    // Un élément fait ne reste pas « pas pour nous ».
    const statuts = { ...e.statuts };
    elements.forEach((x) => { if (statuts[cle(x.type, x.ref)] === 'non') delete statuts[cle(x.type, x.ref)]; });
    const moments = [...e.moments, m].sort((a, b) => a.date.localeCompare(b.date));
    return { ...e, statuts, moments, defi: defi && e.defi ? { ...e.defi, fait: m.date } : e.defi };
  });
  return id;
}

export function supprimerMoment(id: string): void {
  modifier((e) => {
    const m = e.moments.find((x) => x.id === id);
    const defi = m?.type === 'defi' && e.defi && m.ref === `${e.defi.type}:${e.defi.ref}` ? { ...e.defi, fait: undefined } : e.defi;
    return { ...e, moments: e.moments.filter((x) => x.id !== id), defi };
  });
}

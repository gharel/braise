# 015 : Silhouettes complètes (quatre membres, mains, pieds, nez)

Statut : validée par l’utilisateur le 6 décembre 2026 (« 2 bras et 2 jambes par personnage, ajoute aussi un bout de nez »), codée le 6 décembre 2026, à relire sur la planche (`node scripts/planche-poses.mjs`). `fig` (`poses.ts`) construit toujours deux bras et deux jambes (le proche, puis l’éloigné, `loin`, dessiné en premier et mêlé au fond de la vignette), une main, un pied orienté par l’avant du corps (`av`) et un nez (`nez`) ; Vitest vérifie les quatre membres, les mains, les pieds, le nez, les longueurs et le cadre sur les 80 poses

**Constat** (planche 0.5.0) : on ne voit pas toujours les pieds, les mains, ni tous les membres. Beaucoup de silhouettes n’ont qu’un bras ou qu’une jambe, ou aucun bras. Et on ne sait pas dans quelle direction chacun regarde.

**Objectif** : chaque personnage montre toujours **deux bras et deux jambes**, avec **mains et pieds visibles**, et un **bout de nez** qui indique où il regarde.

## Règles

- **Quatre membres par personnage**, sur les 80 schémas. Le bras et la jambe du côté éloigné sont dessinés derrière le corps, dans une teinte un peu plus claire de la même couleur, pour qu’on les distingue sans confusion avec l’autre personnage. Un membre caché par l’autre corps se voit quand même dépasser (main, pied).
- **Mains** : un petit disque au bout de chaque bras. **Pieds** : un court segment au bout de chaque tibia, orienté vers l’avant du corps (pied à plat au sol quand on est debout, pointé quand la jambe est levée).
- **Nez** : un petit triangle arrondi sur le bord de la tête, dans la direction du regard. Il suit le texte : les visages qui se regardent, la tête tournée vers l’arrière, le front sur le matelas (nez vers le bas), le regard vers le plafond. En vue de dessus, le nez indique le côté vers lequel la tête est tournée.
- **Bras posés là où dit le texte** quand c’est possible (hanches, épaules, matelas, mur, chevilles) ; sinon un geste naturel, jamais un bras qui pend dans le vide sans raison.
- Échelle et proportions inchangées (spec 014) : bras de 20 à 26, mains au bout.
- **Test** : chaque personnage déclare deux bras et deux jambes complets (épaule, coude facultatif, main ; hanche, genou, cheville, pied) et un nez ; Vitest vérifie leur présence, leurs longueurs et qu’ils restent dans le cadre.
- Contrôle : planche régénérée, relue par l’utilisateur.

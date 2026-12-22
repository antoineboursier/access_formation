/** Classeur Excel minimal (Office Open XML), écrit directement : pas de bibliothèque lourde. */
import { strToU8, zipSync } from 'fflate';

export interface Feuille { nom: string; largeurs: number[]; lignes: (string | number)[][] }

const x = (t: string) => t
  .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '')
  .replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]!);
const colonne = (i: number): string => (i >= 26 ? colonne(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));

const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const PAQUET = 'http://schemas.openxmlformats.org/package/2006';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml';

export function classeur(feuilles: Feuille[], couleur: string, auteur: string): Uint8Array {
  const f: Record<string, Uint8Array> = {};
  const mettre = (chemin: string, contenu: string) => { f[chemin] = strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n${contenu}`); };

  mettre('[Content_Types].xml', `<Types xmlns="${PAQUET}/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="${TYPE}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${TYPE}.styles+xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
${feuilles.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${TYPE}.worksheet+xml"/>`).join('')}</Types>`);
  mettre('_rels/.rels', `<Relationships xmlns="${PAQUET}/relationships"><Relationship Id="r1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/><Relationship Id="r2" Type="${PAQUET}/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`);
  mettre('docProps/core.xml', `<cp:coreProperties xmlns:cp="${PAQUET}/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Résultats de la formation</dc:title><dc:creator>${x(auteur)}</dc:creator><dc:language>fr-FR</dc:language></cp:coreProperties>`);
  mettre('xl/workbook.xml', `<workbook xmlns="${NS}" xmlns:r="${REL}"><sheets>${feuilles.map((s, i) => `<sheet name="${x(s.nom)}" sheetId="${i + 1}" r:id="r${i + 1}"/>`).join('')}</sheets></workbook>`);
  mettre('xl/_rels/workbook.xml.rels', `<Relationships xmlns="${PAQUET}/relationships">${feuilles.map((_, i) => `<Relationship Id="r${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rs" Type="${REL}/styles" Target="styles.xml"/></Relationships>`);
  // Deux styles : 0 = cellule, 1 = en-tête aux couleurs de la marque
  mettre('xl/styles.xml', `<styleSheet xmlns="${NS}"><fonts count="2"><font><sz val="11"/><name val="Verdana"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Verdana"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF${couleur.slice(1).toUpperCase()}"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf fontId="1" fillId="2" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf></cellXfs></styleSheet>`);

  feuilles.forEach((s, i) => {
    const lignes = s.lignes.map((l, r) => `<row r="${r + 1}">${l.map((v, c) => {
      const ref = `r="${colonne(c)}${r + 1}" s="${r === 0 ? 1 : 0}"`;
      return typeof v === 'number' ? `<c ${ref}><v>${v}</v></c>` : `<c ${ref} t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`;
    }).join('')}</row>`).join('');
    const cols = s.largeurs.map((l, c) => `<col min="${c + 1}" max="${c + 1}" width="${l}" customWidth="1"/>`).join('');
    mettre(`xl/worksheets/sheet${i + 1}.xml`, `<worksheet xmlns="${NS}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${lignes}</sheetData></worksheet>`);
  });
  return zipSync(f);
}

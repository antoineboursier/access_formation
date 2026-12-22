import type { Marque } from './marque';

export type TypeActivite = 'jeu' | 'question' | 'quiz';
export interface Activite { id: string; type: TypeActivite; ref: string; titre: string; lancee: number; revelee?: boolean }
export interface Participant { id: string; prenom: string; nom: string; email?: string; inscrit: number; fictif?: boolean }
export interface Resultat { participant: string; activite: string; ref: string; score?: number; sur?: number; temps?: number; detail?: string; fait: number }
export interface Reponse { participant: string; activite: string; question: string; valeur: string }

export interface Session {
  id: string;
  code: string;
  formation: string;
  formateur: string;
  date: string;
  duree: string;
  marque: Marque;
  ouverte: number;
  close?: number;
  /** Activité envoyée à tout le monde en ce moment. */
  activite: Activite | null;
  historique: Activite[];
  participants: Participant[];
  resultats: Resultat[];
  reponses: Reponse[];
  /** Personnes à qui le formateur délivre un certificat de présence. */
  certificats: string[];
  /** Date d'effacement automatique des adresses email. */
  effacement: number;
}
